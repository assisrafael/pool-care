// How much of a product makes a change, docs/DOSING.md "Dose formulas" for the generic types and
// "Doses from a real product" for the database entries. This file knows each formula and label
// figure and the pH at which it applies; the order of the steps (`R-2`, `R-4`, `R-9`) is not here.
import { isPositive, roundTablets } from './amounts.ts';
import { catalogue, type CatalogueId, type Figure, type LabelDose } from './catalogue.ts';
import { products, type ProductId, type Purpose } from './products.ts';

export type DoseRequest =
  /**
   * `by` is the change wanted in ppm, always positive. A shock is never dosed with the routine
   * figure of a label (`R-21`).
   */
  | { purpose: 'chlorine'; by: number; shock?: boolean }
  | { purpose: 'alkalinityUp' | 'hardnessUp' | 'cyaUp'; by: number }
  /** One part: `by` above 10 ppm is cut to 10. `ph` is the current reading (`R-8`). */
  | { purpose: 'alkalinityDown'; by: number; ph: number }
  /**
   * From the current pH towards 7.5. `alkalinity` is needed by `P-BAR` and `P-PHDD`. With
   * `'notMeasured'` (`R-14`) the 80 ppm column is used and a reducer dose is one small part.
   */
  | { purpose: 'phUp' | 'phDown'; ph: number; alkalinity?: number | 'notMeasured' };

export interface Dose {
  /** Not rounded: see `roundAmount`. */
  amount: number;
  unit: 'g' | 'mL';
}

/** A generic type or a real product of the database. */
export type ChosenId = ProductId | CatalogueId;

/** `R-19`: the maker's own figures, or the published strength in the generic formulas. */
export type Way = 'label' | 'strength';

export function isCatalogueId(id: string): id is CatalogueId {
  return Object.hasOwn(catalogue, id);
}

/** The chemical type, which decides purposes, warnings, order and waits (`R-19`). */
export function typeOf(id: ChosenId): ProductId | undefined {
  if (!isCatalogueId(id)) return id;
  const { type } = catalogue[id];
  return type === 'algaecide' || type === 'flocculant' ? undefined : type;
}

/** Density of `P-LIQ` in g/mL. */
const LIQUID_CHLORINE_DENSITY = 1.15;
/** `R-8`: no acid below this pH. */
const LOWEST_PH_FOR_ACID = 7.2;
/** The lower of the two alkalinity columns of the pH tables, in ppm. */
const LOWEST_COLUMN = 80;
/** `R-14`: the share of the table dose in one reducer part when alkalinity is not measured. */
const PART_WITHOUT_ALKALINITY = 0.5;
/** The largest drop in alkalinity of one part, in ppm. */
const LARGEST_PART = 10;

/** Rows of amounts by pH, one amount for each alkalinity column. */
type Table = readonly (readonly [ph: number, amounts: readonly number[]])[];

/** The alkalinity columns of the generic tables, in ppm. */
const COLUMNS = [LOWEST_COLUMN, 120];

/** `P-BAR` rates in g/m³. */
const barRates: Table = [
  [6.4, [46, 74]],
  [6.6, [38, 61]],
  [6.8, [30, 48]],
  [7.0, [21, 34]],
  [7.2, [13, 21]],
];

/** `P-PHDD` rates in g/m³. The first row is the zero at the aim, for readings below 7.8. */
const phddRates: Table = [
  [7.5, [0, 0]],
  [7.8, [7, 10]],
  [8.0, [12, 16]],
  [8.2, [17, 23]],
  [8.4, [20, 29]],
];

/** A straight line between the points, held at the first and the last. */
function between(points: readonly (readonly [at: number, value: number])[], at: number): number {
  let [low, lowValue] = points[0]!;
  for (const [high, highValue] of points) {
    if (at <= high) {
      if (high === low) return highValue;
      return lowValue + ((highValue - lowValue) * (at - low)) / (high - low);
    }
    [low, lowValue] = [high, highValue];
  }
  return lowValue;
}

/** Straight lines between rows and between columns, held at the edges of the table. */
function interpolate(
  table: Table,
  columns: readonly number[],
  ph: number,
  alkalinity: number,
): number {
  const rows = table.map(([rowPh, amounts]) => {
    const points = columns.map((column, index) => [column, amounts[index]!] as const);
    return [rowPh, between(points, alkalinity)] as const;
  });
  return between(rows, ph);
}

function isPh(value: number): boolean {
  return isPositive(value) && value <= 14;
}

/** The amount per m³ of water, in the unit of the product. */
function rate(id: ProductId, request: DoseRequest): number | undefined {
  if (!('by' in request)) {
    const { purpose, ph, alkalinity } = request;
    if (alkalinity !== 'notMeasured') return phRate(id, ph, alkalinity);
    const perCubicMetre = phRate(id, ph, LOWEST_COLUMN);
    if (perCubicMetre === undefined) return undefined;
    return purpose === 'phDown' ? perCubicMetre * PART_WITHOUT_ALKALINITY : perCubicMetre;
  }
  if (!isPositive(request.by)) return undefined;
  if (request.purpose === 'alkalinityDown') {
    if (!isPh(request.ph) || request.ph < LOWEST_PH_FOR_ACID) return undefined;
    const by = Math.min(request.by, LARGEST_PART);
    if (id === 'P-PHDD') return 2.4 * by;
    if (id === 'P-PHDL') return 1.0 * by;
    if (id === 'P-PHDX') return 0.5 * by;
    return undefined;
  }
  const { by } = request;
  switch (id) {
    case 'P-CAH':
    case 'P-DIC':
    case 'P-TRI':
      return chlorine(id, by);
    case 'P-LIQ': {
      const perGram = chlorine(id, by);
      return perGram === undefined ? undefined : perGram / LIQUID_CHLORINE_DENSITY;
    }
    case 'P-BIC':
      return 1.7 * by;
    case 'P-CAL':
      return 1.5 * by;
    case 'P-CYA':
      return 1.0 * by;
    default:
      return undefined;
  }
}

/** Grams of product per m³ for `by` ppm of free chlorine. */
function chlorine(id: ProductId, by: number): number | undefined {
  const strength = products[id].strength?.min;
  return strength === undefined ? undefined : by / (strength / 100);
}

function phRate(id: ProductId, ph: number, alkalinity: number | undefined): number | undefined {
  if (!isPh(ph)) return undefined;
  const hasAlkalinity = alkalinity !== undefined && Number.isFinite(alkalinity) && alkalinity >= 0;
  const low = ph < 7.2;
  const high = ph > 7.6;
  switch (id) {
    case 'P-BAR':
      return low && hasAlkalinity ? interpolate(barRates, COLUMNS, ph, alkalinity) : undefined;
    case 'P-PHUL':
      if (!low) return undefined;
      return ph >= 7.0 ? 10 : ph >= 6.8 ? 15 : 20;
    case 'P-PHDD':
      return high && hasAlkalinity ? interpolate(phddRates, COLUMNS, ph, alkalinity) : undefined;
    case 'P-PHDL':
      if (!high) return undefined;
      if (ph < 7.8) return (10 * (ph - 7.5)) / 0.3;
      return ph <= 8.0 ? 10 : 20;
    case 'P-PHDX':
      if (!high) return undefined;
      return ph <= 8.0 ? 5 : 10;
    default:
      return undefined;
  }
}

/** `R-20`: a range on a label is read at its lower end. */
const lowerEnd = (figure: Figure) => (typeof figure === 'number' ? figure : figure[0]);

type PhRequest = Extract<DoseRequest, { ph: number; purpose: 'phUp' | 'phDown' }>;
type PhDose = Extract<LabelDose, { kind: 'phBands' | 'phTable' }>;

/** The label amount per m³ for a pH correction, before any halving for `R-14`. */
function labelPhRate(type: ProductId, label: PhDose, request: PhRequest): number | undefined {
  const { purpose, ph } = request;
  // The app's targets decide whether to dose, whatever the label says (`R-20`).
  if (!isPh(ph) || (purpose === 'phUp' ? ph >= 7.2 : ph <= 7.6)) return undefined;
  const alkalinity = request.alkalinity === 'notMeasured' ? LOWEST_COLUMN : request.alkalinity;

  if (label.kind === 'phTable') {
    const table: Table = label.rows.map((row) => [row.ph, row.amounts.map(lowerEnd)]);
    if (!label.alkalinities)
      return between(
        table.map(([at, [amount]]) => [at, amount!]),
        ph,
      );
    if (alkalinity === undefined || !Number.isFinite(alkalinity) || alkalinity < 0) {
      return undefined;
    }
    return interpolate(table, label.alkalinities, ph, alkalinity);
  }

  // A raiser band stops short of its upper pH, a reducer band includes it (`R-23`).
  const band = label.bands.find(
    ({ from, to }) =>
      (from === undefined || ph >= from) &&
      (to === undefined || (purpose === 'phUp' ? ph < to : ph <= to)),
  );
  if (band) return lowerEnd(band.amount);
  const smallest = Math.min(...label.bands.map(({ amount }) => lowerEnd(amount)));
  if (purpose === 'phUp') {
    const generic = phRate(type, ph, alkalinity);
    return generic === undefined ? undefined : Math.min(smallest, generic);
  }
  const lowest = Math.min(...label.bands.flatMap(({ from }) => from ?? []));
  return ph < lowest ? (smallest * (ph - 7.5)) / (lowest - 7.5) : undefined;
}

/** The label figure that applies to the request, if the entry publishes one (`R-19`). */
function labelDose(id: CatalogueId, request: DoseRequest): LabelDose | undefined {
  const { doses } = catalogue[id];
  const of = (...kinds: LabelDose['kind'][]) => {
    for (const kind of kinds) {
      const found = doses.find((label) => label.kind === kind);
      if (found) return found;
    }
    return undefined;
  };
  switch (request.purpose) {
    case 'chlorine':
      // Label doses are routine doses, never a shock (`R-21`).
      return request.shock ? undefined : of('volume');
    case 'phUp':
    case 'phDown':
      return of('phBands', 'phTable');
    case 'alkalinityDown':
      return of('perTenPpm', 'alkalinityAbove');
    default:
      return of('perTenPpm');
  }
}

/** The amount of a real product per m³, `R-19` to `R-21`. */
function catalogueRate(
  id: CatalogueId,
  type: ProductId,
  request: DoseRequest,
): { perCubicMetre: number; unit: Dose['unit'] } | undefined {
  // Tablets are for upkeep, never for a chlorine or shock step: see `labelTablets`.
  if (type === 'P-TRI') return undefined;
  if (request.purpose === 'chlorine' && request.shock && type !== 'P-CAH') return undefined;
  if ('by' in request && !isPositive(request.by)) return undefined;
  const label = labelDose(id, request);
  if (!label) {
    const { strength } = catalogue[id];
    if (request.purpose !== 'chlorine' || !strength) return undefined;
    return { perCubicMetre: request.by / (strength.min / 100), unit: 'g' };
  }
  switch (label.kind) {
    case 'volume':
      return { perCubicMetre: lowerEnd(label.amount), unit: label.unit };
    case 'perTenPpm': {
      if (!('by' in request)) return undefined;
      const part = request.purpose === 'alkalinityDown';
      if (part && (!isPh(request.ph) || request.ph < LOWEST_PH_FOR_ACID)) return undefined;
      const by = part ? Math.min(request.by, LARGEST_PART) : request.by;
      return { perCubicMetre: (label.amount * by) / 10, unit: label.unit };
    }
    case 'alkalinityAbove': {
      // No drop is stated, so the one dose is one part (`R-20`).
      if (request.purpose !== 'alkalinityDown') return undefined;
      if (!isPh(request.ph) || request.ph < LOWEST_PH_FOR_ACID) return undefined;
      return { perCubicMetre: label.amount, unit: label.unit };
    }
    case 'phBands':
    case 'phTable': {
      if (request.purpose !== 'phUp' && request.purpose !== 'phDown') return undefined;
      const rate = labelPhRate(type, label, request);
      if (rate === undefined) return undefined;
      const half = request.purpose === 'phDown' && request.alkalinity === 'notMeasured';
      return { perCubicMetre: half ? rate * PART_WITHOUT_ALKALINITY : rate, unit: label.unit };
    }
    default:
      return undefined;
  }
}

/** Which way a real product is dosed for a purpose, known even before the amount is. */
export function wayOf(id: CatalogueId, purpose: Purpose, shock = false): Way {
  const request = { purpose, by: 1, shock } as DoseRequest;
  return labelDose(id, request) ? 'label' : 'strength';
}

/** `R-21`: how many tablets of a real product the label asks for, for upkeep. */
export function labelTablets(id: CatalogueId, volume: number): number | undefined {
  const label = catalogue[id].doses.find((entry) => entry.kind === 'tablets');
  if (label?.kind !== 'tablets' || !isPositive(volume)) return undefined;
  return roundTablets((label.tablets * volume) / label.perCubicMetres);
}

/** The unit a product is measured in, known even without an amount. */
export function unitOf(id: ChosenId): Dose['unit'] {
  if (!isCatalogueId(id)) {
    return id === 'P-LIQ' || id === 'P-PHUL' || id === 'P-PHDL' || id === 'P-PHDX' ? 'mL' : 'g';
  }
  // A product dosed by its strength alone has no label unit, and is weighed.
  for (const entry of catalogue[id].doses) if ('unit' in entry) return entry.unit;
  return 'g';
}

/**
 * The amount of a product for one change in a pool of `volume` m³. `undefined` when the product
 * does not serve the purpose, a number needed is missing or impossible, or the reference gives no
 * dose at that pH.
 */
export function dose(id: ChosenId, request: DoseRequest, volume: number): Dose | undefined {
  const type = typeOf(id);
  if (!type) return undefined;
  const purposes: readonly Purpose[] = products[type].purposes;
  if (!purposes.includes(request.purpose) || !isPositive(volume)) return undefined;
  let found: { perCubicMetre: number; unit: Dose['unit'] } | undefined;
  if (isCatalogueId(id)) found = catalogueRate(id, type, request);
  else {
    const perCubicMetre = rate(id, request);
    if (perCubicMetre !== undefined) found = { perCubicMetre, unit: unitOf(id) };
  }
  if (!found) return undefined;
  const amount = found.perCubicMetre * volume;
  return isPositive(amount) ? { amount, unit: found.unit } : undefined;
}
