// The ordered plan of docs/DOSING.md: "Order of correction" (`R-9`), waiting and retesting
// (`R-11`), swimming (`R-12`), shock dose (`R-13`) and the safety warnings. Everything returned is
// keys and numbers, so that both languages can word it.
//
// The plan is worked out again after each step from the new readings (`R-10`), so only the amount
// of the first step is final. After a shock has been added, ask again with `shock` off.
import { isPositive, roundAmount } from './amounts.ts';
import { catalogue, type CatalogueId } from './catalogue.ts';
import {
  dose,
  isCatalogueId,
  typeOf,
  wayOf,
  type ChosenId,
  type Dose,
  type DoseRequest,
  type Way,
} from './dose.ts';
import { defaultProducts, products, type ProductId, type Purpose } from './products.ts';
import { drainFraction } from './upkeep.ts';

/**
 * Free chlorine, alkalinity, cyanuric acid and calcium hardness in ppm. Alkalinity left out means
 * not measured (`R-14`).
 */
export interface Readings {
  freeChlorine: number;
  ph: number;
  alkalinity?: number;
  cya?: number;
  hardness?: number;
}

export interface PlanInput {
  /** In m³. */
  volume: number;
  readings: Readings;
  /** The type or real product chosen for a purpose; the default is used for the others. */
  products?: Partial<Record<Purpose, ChosenId>>;
  /** Every product the owner has for a purpose, to offer the ones that fit a step. */
  ticked?: Partial<Record<Purpose, readonly ChosenId[]>>;
  shock?: boolean;
  /** The same values in the water used to refill. Cyanuric acid is taken as 0 when left out. */
  fill?: { cya?: number; hardness?: number };
  /** An indoor pool needs no stabiliser. */
  indoor?: boolean;
  /**
   * Set when the last step done was a part of the alkalinity reducer (`R-8`) or, without
   * alkalinity, of the pH reducer (`R-14`).
   */
  afterAcidPart?: boolean;
}

export type StepKind =
  | 'drain'
  | 'raisePh'
  | 'lowerAlkalinity'
  | 'raiseAlkalinity'
  | 'lowerPh'
  | 'chlorine'
  | 'shock'
  /** Add nothing, keep the filter running and test again. */
  | 'wait'
  | 'raiseHardness'
  | 'raiseCya';

export type Value = keyof Readings;

export type SafetyId =
  | 'SAFE-1'
  | 'SAFE-2'
  | 'SAFE-3'
  | 'SAFE-4'
  | 'SAFE-5'
  | 'SAFE-6'
  | 'SAFE-7'
  | 'SAFE-8'
  | 'SAFE-9';

export type Note =
  | 'afterSunset'
  | 'dissolveFirst'
  | 'drainInStages'
  | 'neverDrainWhole'
  /** A further reducer part, not to be added once pH is in range. */
  | 'onlyIfPhHigh';

export interface Step {
  kind: StepKind;
  /** The chemical type, also when a real product is used. */
  product?: ProductId;
  /** The real product, when one is used. */
  catalogueId?: CatalogueId;
  /** `R-19`: how the real product is dosed. */
  way?: Way;
  /** The ticked products the owner can switch between here, when two or more fit the step. */
  options?: ChosenId[];
  /** Rounded (`R-7`). Left out when it can only be worked out after a retest. */
  dose?: Dose;
  /** Share of the water to replace, from 0 to 1, and the same in m³. Not rounded. */
  drain?: { share: number; volume: number };
  /** Hours with the filter running; for a drain, after refilling. */
  waitHours: number;
  retest: Value[];
  /** To test once more the next day. */
  retestNextDay?: Value[];
  warnings: SafetyId[];
  notes: Note[];
}

export type Advice =
  /** `R-15`: free chlorine above 3 ppm and no shock step. */
  | 'chlorineHigh'
  /** `R-15`: the same with a shock step, whose chlorine is for the shock. */
  | 'chlorineHighShock'
  | 'cyaHigh'
  | 'hardnessHigh'
  /** The new water has too much hardness for draining to reach the aim. */
  | 'drainCannotReach'
  /** The hardness of the new water is needed to say how much to drain. */
  | 'testFillHardness'
  | 'shockMeasureCya'
  /**
   * The chosen chlorine is not for this step: tablets, or stabilised chlorine in a shock or with
   * cyanuric acid above 50.
   */
  | 'chlorineProductReplaced'
  /** The same, with liquid chlorine in its place because of the hardness (`R-16`). */
  | 'chlorineProductReplacedLiquid'
  /** `R-16`: liquid chlorine is used where calcium hypochlorite would be. */
  | 'liquidForHardness'
  /** `R-14`: given with every plan worked out without alkalinity. */
  | 'measureAlkalinity';

export interface Plan {
  steps: Step[];
  advice: Advice[];
  /** `R-12`: nobody swims while there are steps to follow. */
  swimming: boolean;
}

export interface InputError {
  field: 'volume' | Value | 'fillCya' | 'fillHardness';
  reason: 'missing' | 'notANumber' | 'negative' | 'phOutOfRange' | 'notPositive';
}

export type PlanResult = { ok: true; plan: Plan } | { ok: false; errors: InputError[] };

/** More parts than this are not listed; the next plan lists those that remain. */
const MOST_PARTS = 20;

const acid: SafetyId[] = ['SAFE-2'];
const chlorineWarnings: SafetyId[] = ['SAFE-2', 'SAFE-3', 'SAFE-4'];
/** Attached to every step that adds a product. */
const anyProduct: SafetyId[] = ['SAFE-1', 'SAFE-5', 'SAFE-6', 'SAFE-7', 'SAFE-8', 'SAFE-9'];

function warningsFor(id: ProductId): SafetyId[] {
  const purposes = products[id].purposes;
  const extra = purposes.includes('chlorine')
    ? chlorineWarnings
    : purposes.includes('phDown')
      ? acid
      : [];
  return [...anyProduct, ...extra].sort();
}

/** `R-11`. */
function waiting(id: ProductId): Pick<Step, 'waitHours' | 'retest' | 'retestNextDay'> {
  switch (id) {
    case 'P-BIC':
      return { waitHours: 6, retest: ['alkalinity', 'ph'], retestNextDay: ['ph'] };
    case 'P-BAR':
      return { waitHours: 6, retest: ['ph', 'alkalinity'] };
    case 'P-PHUL':
      return { waitHours: 2, retest: ['ph', 'alkalinity'] };
    case 'P-PHDD':
    case 'P-PHDL':
    case 'P-PHDX':
      return { waitHours: 6, retest: ['alkalinity', 'ph'] };
    case 'P-CAL':
      return { waitHours: 24, retest: ['hardness', 'ph'] };
    case 'P-CYA':
      return { waitHours: 72, retest: ['cya'] };
    default:
      return { waitHours: 2, retest: ['freeChlorine'] };
  }
}

/** `R-22`: the hours a label asks to wait before the next step, 0 when it gives none. */
function labelHours(id: CatalogueId): number {
  const { type, wait } = catalogue[id];
  const { filter = 0, retest = 0 } = wait;
  const filtering = typeof filter === 'number' ? filter : filter[1];
  let retesting =
    retest === 'nextMorning' ? 12 * 60 : retest === 'nextDay' ? 24 * 60 : Number(retest);
  // A next-day check of pH after an alkalinity raiser is a second check, already asked for.
  if (type === 'P-BIC' && retesting >= 24 * 60) retesting = 0;
  return Math.max(filtering, retesting) / 60;
}

function waitStep(waitHours: number, retest: Value[]): Step {
  return { kind: 'wait', waitHours, retest, warnings: [], notes: [] };
}

function check(input: PlanInput): InputError[] {
  const errors: InputError[] = [];
  const { volume, readings, fill } = input;
  if (!isPositive(volume)) errors.push({ field: 'volume', reason: 'notPositive' });

  const values: [InputError['field'], number | undefined, required: boolean][] = [
    ['freeChlorine', readings.freeChlorine, true],
    ['ph', readings.ph, true],
    ['alkalinity', readings.alkalinity, false],
    ['cya', readings.cya, false],
    ['hardness', readings.hardness, false],
    ['fillCya', fill?.cya, false],
    ['fillHardness', fill?.hardness, false],
  ];
  for (const [field, value, required] of values) {
    if (value === undefined) {
      if (required) errors.push({ field, reason: 'missing' });
    } else if (!Number.isFinite(value)) {
      errors.push({ field, reason: 'notANumber' });
    } else if (field === 'ph' && (value < 0 || value > 14)) {
      errors.push({ field, reason: 'phOutOfRange' });
    } else if (value < 0) {
      errors.push({ field, reason: 'negative' });
    }
  }
  return errors;
}

function workOut(input: PlanInput): Plan {
  const { volume, readings, fill } = input;
  const { freeChlorine, ph, alkalinity, cya, hardness } = readings;
  const steps: Step[] = [];
  const advice: Advice[] = [];
  let drained = false;

  const serves = (id: ChosenId, purpose: Purpose) => {
    const type = typeOf(id);
    return type !== undefined && products[type].purposes.includes(purpose);
  };

  const chosen = (purpose: Purpose): ChosenId => {
    const id = input.products?.[purpose];
    return id && serves(id, purpose) ? id : defaultProducts[purpose];
  };

  /** `fits` leaves out what a safety rule forbids for the step. */
  const offer = (purpose: Purpose, fits: (id: ChosenId) => boolean = () => true) => {
    const options = input.ticked?.[purpose]?.filter((id) => serves(id, purpose) && fits(id)) ?? [];
    return options.length > 1 ? { options } : {};
  };

  const add = (
    kind: StepKind,
    id: ChosenId,
    purpose: Purpose,
    request?: DoseRequest,
    fits?: (id: ChosenId) => boolean,
  ): Step => {
    const type = typeOf(id)!;
    const real = isCatalogueId(id) ? id : undefined;
    const usual = waiting(type);
    // New water changes every reading, so nothing after a drain has an amount yet.
    const amount = request && !drained ? dose(id, request, volume) : undefined;
    const step: Step = {
      kind,
      product: type,
      ...(real && { catalogueId: real, way: wayOf(real, purpose, kind === 'shock') }),
      ...offer(purpose, fits),
      ...(amount && { dose: { amount: roundAmount(amount.amount), unit: amount.unit } }),
      ...usual,
      // `R-6`: a longer wait on the label prevails.
      ...(real && { waitHours: Math.max(usual.waitHours, labelHours(real)) }),
      warnings: warningsFor(type),
      notes: [],
    };
    steps.push(step);
    return step;
  };

  // 1. `R-DRAIN`
  const shares: number[] = [];
  let drain = false;
  const cyaHigh = cya !== undefined && cya > 50;
  if (cyaHigh) advice.push('cyaHigh');
  if (cya !== undefined && cya > 100) {
    const share = drainFraction(cya, 40, fill?.cya ?? 0);
    if (share === undefined) advice.push('drainCannotReach');
    else {
      drain = true;
      shares.push(share);
    }
  }
  if (hardness !== undefined && hardness > 400) {
    advice.push('hardnessHigh');
    if (fill?.hardness === undefined) {
      drain = true;
      advice.push('testFillHardness');
    } else {
      const share = drainFraction(hardness, 250, fill.hardness);
      if (share !== undefined) {
        drain = true;
        shares.push(share);
      } else if (!advice.includes('drainCannotReach')) advice.push('drainCannotReach');
    }
  }
  if (drain) {
    const share = shares.length > 0 ? Math.max(...shares) : undefined;
    // Without alkalinity, only what was measured is tested again (`R-14`).
    const all: Value[] = ['freeChlorine', 'ph', 'alkalinity', 'cya', 'hardness'];
    steps.push({
      kind: 'drain',
      ...(share !== undefined && { drain: { share, volume: share * volume } }),
      waitHours: 6,
      retest: alkalinity === undefined ? all.filter((value) => readings[value] !== undefined) : all,
      warnings: [],
      notes: ['drainInStages', 'neverDrainWhole'],
    });
    drained = true;
  }

  // 2. pH below 7.2. A pH near 0 is read as 1: the dose tables stop far above both.
  const lowPh = ph < 7.2;
  if (lowPh && input.afterAcidPart) {
    steps.push(waitStep(24, ['ph', 'alkalinity']));
  } else if (lowPh) {
    add('raisePh', chosen('phUp'), 'phUp', {
      purpose: 'phUp',
      ph: Math.max(ph, 1),
      alkalinity: alkalinity ?? 'notMeasured',
    });
  }

  // 3. Total alkalinity, left out when it was not measured (`R-14`)
  if (alkalinity !== undefined && alkalinity < 80) {
    // Raising the pH first may raise the alkalinity too, so the amount then waits for the retest.
    add(
      'raiseAlkalinity',
      chosen('alkalinityUp'),
      'alkalinityUp',
      lowPh ? undefined : { purpose: 'alkalinityUp', by: 100 - alkalinity },
    );
  } else if (alkalinity !== undefined && alkalinity > 120) {
    const parts = Math.min(Math.ceil((alkalinity - 120) / 10), MOST_PARTS);
    for (let part = 0; part < parts; part++) {
      // `R-10`: later parts wait for their own reading; `dose` gives none below pH 7.2 (`R-8`).
      add(
        'lowerAlkalinity',
        chosen('alkalinityDown'),
        'alkalinityDown',
        part === 0 ? { purpose: 'alkalinityDown', by: alkalinity - 100, ph } : undefined,
      );
    }
  }

  // 4. pH above 7.6
  if (ph > 7.6) {
    const id = chosen('phDown');
    if (alkalinity === undefined) {
      // `R-14`: small parts. A part is half a dose, so a second one is listed; its amount comes
      // from the retest.
      add('lowerPh', id, 'phDown', { purpose: 'phDown', ph, alkalinity: 'notMeasured' });
      add('lowerPh', id, 'phDown').notes.push('onlyIfPhHigh');
    } else {
      // After an alkalinity step the dose comes from a new reading (`R-4`).
      const alkalinityFirst = alkalinity < 80 || alkalinity > 120;
      add(
        'lowerPh',
        id,
        'phDown',
        alkalinityFirst ? undefined : { purpose: 'phDown', ph, alkalinity },
      );
    }
  }

  // 5. Free chlorine or shock
  const preferred = chosen('chlorine');
  const preferredType = typeOf(preferred)!;
  // `R-16`: without a drain, hard water gets no more calcium.
  const noCalcium = !drained && hardness !== undefined && hardness > 400;
  /** Whether a chlorine may be dosed in the step, apart from the calcium of `R-16`. */
  const suits = (id: ChosenId, shock: boolean) => {
    const type = typeOf(id)!;
    // Tablets are for upkeep only.
    if (type === 'P-TRI') return false;
    // Above 50 ppm of cyanuric acid, stabilised chlorine is stopped (`R-9`).
    if (type === 'P-DIC') return !shock && !cyaHigh;
    // `R-21`: a label dose is never a shock, so a real product without a strength cannot give one.
    return !(shock && isCatalogueId(id) && !catalogue[id].strength);
  };
  const offered = (shock: boolean) => (id: ChosenId) =>
    suits(id, shock) && !(noCalcium && typeOf(id) === 'P-CAH');
  const chlorineFor = (shock: boolean): ChosenId => {
    const replace = !suits(preferred, shock);
    const usual = replace ? defaultProducts.chlorine : preferred;
    const calcium = noCalcium && typeOf(usual) === 'P-CAH';
    if (replace) {
      advice.push(noCalcium ? 'chlorineProductReplacedLiquid' : 'chlorineProductReplaced');
    }
    if (calcium) advice.push('liquidForHardness');
    return calcium ? 'P-LIQ' : usual;
  };
  let shocked = false;
  if (input.shock) {
    // `R-13`
    const level = Math.max(10, 0.4 * (cya ?? 0));
    if (cya === undefined) advice.push('shockMeasureCya');
    // With cyanuric acid above 100 the level comes from the reading after the drain.
    if (drained || level > freeChlorine) {
      const id = chlorineFor(true);
      const request = { purpose: 'chlorine', by: level - freeChlorine, shock: true } as const;
      const step = add('shock', id, 'chlorine', request, offered(true));
      step.notes.push('afterSunset');
      step.waitHours = 4;
      steps.push(waitStep(6, ['freeChlorine', 'ph']));
      shocked = true;
    }
  }
  if (!shocked && freeChlorine < 1) {
    const id = chlorineFor(false);
    const request = { purpose: 'chlorine', by: 2 - freeChlorine } as const;
    add('chlorine', id, 'chlorine', request, offered(false));
  }
  if (freeChlorine > 3) {
    advice.push(shocked ? 'chlorineHighShock' : 'chlorineHigh');
    // Waiting is a step of its own only when nothing before it takes the time.
    if (!shocked && steps.length === 0) steps.push(waitStep(6, ['freeChlorine', 'ph']));
  }

  // 6. Calcium hardness
  if (hardness !== undefined && hardness < 200) {
    add('raiseHardness', chosen('hardnessUp'), 'hardnessUp', {
      purpose: 'hardnessUp',
      by: 250 - hardness,
    });
  }

  // 7. Cyanuric acid
  if (cya !== undefined && cya < 30 && !input.indoor) {
    if (preferredType === 'P-CAH' || preferredType === 'P-LIQ') {
      const request = { purpose: 'cyaUp', by: 40 - cya } as const;
      add('raiseCya', chosen('cyaUp'), 'cyaUp', request).notes.push('dissolveFirst');
    }
  }

  if (alkalinity === undefined) {
    advice.push('measureAlkalinity');
    for (const step of steps) step.retest = step.retest.filter((value) => value !== 'alkalinity');
  }

  return { steps, advice, swimming: steps.length === 0 };
}

/** The steps to follow from the readings, or why the readings cannot be used. */
export function dosePlan(input: PlanInput): PlanResult {
  const errors = check(input);
  return errors.length > 0 ? { ok: false, errors } : { ok: true, plan: workOut(input) };
}
