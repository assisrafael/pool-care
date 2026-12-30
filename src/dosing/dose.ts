// How much of a product makes a change, docs/DOSING.md "Dose formulas". This file knows each
// formula and the pH at which it applies; the order of the steps (`R-2`, `R-4`, `R-9`) is not here.
import { isPositive } from './amounts.ts';
import { products, type ProductId, type Purpose } from './products.ts';

export type DoseRequest =
  /** `by` is the change wanted in ppm, always positive. */
  | { purpose: 'chlorine' | 'alkalinityUp' | 'hardnessUp' | 'cyaUp'; by: number }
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

type Table = readonly (readonly [ph: number, at80: number, at120: number])[];

/** `P-BAR` rates in g/m³. */
const barRates: Table = [
  [6.4, 46, 74],
  [6.6, 38, 61],
  [6.8, 30, 48],
  [7.0, 21, 34],
  [7.2, 13, 21],
];

/** `P-PHDD` rates in g/m³. The first row is the zero at the aim, for readings below 7.8. */
const phddRates: Table = [
  [7.5, 0, 0],
  [7.8, 7, 10],
  [8.0, 12, 16],
  [8.2, 17, 23],
  [8.4, 20, 29],
];

/** Straight lines between rows and between the two columns, held at the edges of the table. */
function interpolate(table: Table, ph: number, alkalinity: number): number {
  const share = (Math.min(Math.max(alkalinity, 80), 120) - 80) / 40;
  const rows = table.map(([rowPh, at80, at120]) => [rowPh, at80 + (at120 - at80) * share] as const);
  let [lowPh, lowRate] = rows[0]!;
  for (const [highPh, highRate] of rows) {
    if (ph <= highPh) {
      if (highPh === lowPh) return highRate;
      return lowRate + ((highRate - lowRate) * (ph - lowPh)) / (highPh - lowPh);
    }
    [lowPh, lowRate] = [highPh, highRate];
  }
  return lowRate;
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
      return low && hasAlkalinity ? interpolate(barRates, ph, alkalinity) : undefined;
    case 'P-PHUL':
      if (!low) return undefined;
      return ph >= 7.0 ? 10 : ph >= 6.8 ? 15 : 20;
    case 'P-PHDD':
      return high && hasAlkalinity ? interpolate(phddRates, ph, alkalinity) : undefined;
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

/**
 * The amount of a product for one change in a pool of `volume` m³. `undefined` when the product
 * does not serve the purpose, a number needed is missing or impossible, or the reference gives no
 * dose at that pH.
 */
export function dose(id: ProductId, request: DoseRequest, volume: number): Dose | undefined {
  const purposes: readonly Purpose[] = products[id].purposes;
  if (!purposes.includes(request.purpose) || !isPositive(volume)) return undefined;
  const perCubicMetre = rate(id, request);
  if (perCubicMetre === undefined) return undefined;
  const amount = perCubicMetre * volume;
  if (!isPositive(amount)) return undefined;
  const liquid = id === 'P-LIQ' || id === 'P-PHUL' || id === 'P-PHDL' || id === 'P-PHDX';
  return { amount, unit: liquid ? 'mL' : 'g' };
}
