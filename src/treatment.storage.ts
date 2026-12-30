// The treatment in progress: the last plan shown that has something to do. The inputs are kept to
// work the plan out again when a product is switched, and the plan itself so that an app update
// does not change its amounts. The steps marked done are kept with it. All of it is keys and
// numbers, so it reads in either language.
import { isCatalogueId, typeOf, type Dose } from './dosing/dose.ts';
import { dosePlan, type Plan, type PlanInput } from './dosing/plan.ts';
import { products } from './dosing/products.ts';
import { readingsMessages } from './readings.messages.ts';
import { load, remove, save } from './storage.ts';

/** A step marked done: when, and what went in the water, if anything and if said. */
export interface Done {
  at: number;
  amount?: Dose;
}

export interface Treatment {
  input: PlanInput;
  plan: Plan;
  /** Steps are done in order: `done[i]` is about `plan.steps[i]`. */
  done: Done[];
  /** How many of the steps done come from before the last retest: the plan of `input` follows them. */
  earlier: number;
  /** When the treatment started. It stays the same through retests, which tells treatments apart. */
  started: number;
}

/** As saved: a treatment kept by an earlier version of the app lacks some fields. */
type Kept = Pick<Treatment, 'input' | 'plan'> & Partial<Treatment>;

type Check = (value: unknown) => boolean;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isNumber: Check = (value) => Number.isFinite(value);
const isBoolean: Check = (value) => typeof value === 'boolean';
const optional =
  (check: Check): Check =>
  (value) =>
    value === undefined || check(value);
const listOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
const oneOf =
  (...allowed: string[]): Check =>
  (value) =>
    typeof value === 'string' && allowed.includes(value);
/** Every field passes its check; a field that is not listed is not looked at. */
const shape =
  (checks: Record<string, Check>): Check =>
  (value) =>
    isRecord(value) && Object.entries(checks).every(([key, check]) => check(value[key]));
const valuesOf =
  (check: Check): Check =>
  (value) =>
    isRecord(value) && Object.values(value).every(check);

/** The keys the app has words for, so that anything else would show as nothing. */
const words = readingsMessages.en;
const keyOf = (record: object) => oneOf(...Object.keys(record));

const isProduct = keyOf(products);
const isChosen: Check = (value) =>
  typeof value === 'string' &&
  (isCatalogueId(value) ? typeOf(value) !== undefined : isProduct(value));

const isDose = shape({ amount: isNumber, unit: oneOf('g', 'mL') });

const isStep = shape({
  kind: keyOf(words.steps),
  product: optional(isProduct),
  catalogueId: optional((value) => isChosen(value) && isCatalogueId(value as string)),
  way: optional(keyOf(words.ways)),
  options: optional(listOf(isChosen)),
  dose: optional(isDose),
  drain: optional(shape({ share: isNumber, volume: isNumber })),
  waitHours: isNumber,
  retest: listOf(keyOf(words.values)),
  retestNextDay: optional(listOf(keyOf(words.values))),
  warnings: listOf(keyOf(words.warnings)),
  notes: listOf(keyOf(words.notes)),
});

const isWater = optional(valuesOf(optional(isNumber)));

const isTreatmentShape = shape({
  input: shape({
    volume: isNumber,
    readings: valuesOf(isNumber),
    products: optional(valuesOf(isChosen)),
    ticked: optional(valuesOf(listOf(isChosen))),
    shock: optional(isBoolean),
    fill: isWater,
    indoor: optional(isBoolean),
    afterAcidPart: optional(isBoolean),
  }),
  plan: shape({
    // A plan with nothing to do is never kept.
    steps: (value) => Array.isArray(value) && value.length > 0 && value.every(isStep),
    advice: listOf(keyOf(words.advice)),
    swimming: isBoolean,
  }),
  // Left out of a treatment kept before steps could be marked.
  done: optional(listOf(shape({ at: isNumber, amount: optional(isDose) }))),
  // Both left out of a treatment kept before retests.
  earlier: optional((value) => Number.isInteger(value) && (value as number) >= 0),
  started: optional(isNumber),
});

function isTreatment(value: unknown): value is Kept {
  if (!isTreatmentShape(value)) return false;
  const { input, plan, done = [], earlier = 0 } = value as Kept;
  // The inputs must also still give a plan, for the product switch.
  return earlier <= done.length && done.length <= plan.steps.length && dosePlan(input).ok;
}

export function loadTreatment(): Treatment | undefined {
  const kept = load('treatment', 1, isTreatment);
  if (!kept) return undefined;
  const { done = [], earlier = 0, started = done[0]?.at ?? Date.now() } = kept;
  return { ...kept, done, earlier, started };
}

export function endTreatment(): void {
  remove('treatment', 1);
}

function store(treatment: Treatment): Treatment {
  save('treatment', 1, treatment);
  return treatment;
}

/** For a plan that has been shown: it replaces the one kept, and one with nothing to do ends it. */
export function keepTreatment(input: PlanInput, plan: Plan): Treatment {
  const treatment = { input, plan, done: [], earlier: 0, started: Date.now() };
  if (plan.steps.length > 0) return store(treatment);
  endTreatment();
  return treatment;
}

/**
 * For the plan of a retest: it replaces the steps still to do, after the ones done. One with nothing
 * to do ends the treatment.
 */
export function continueTreatment(before: Treatment, input: PlanInput, plan: Plan): Treatment {
  if (plan.steps.length === 0) return keepTreatment(input, plan);
  const { done, started } = before;
  const steps = [...before.plan.steps.slice(0, done.length), ...plan.steps];
  return store({ input, plan: { ...plan, steps }, done, earlier: done.length, started });
}

/** Whether the last step done was a part of a reducer (`R-8`, or `R-14` without alkalinity). */
export function lastDoneWasPart({ input, plan, done }: Treatment): boolean {
  const kind = plan.steps[done.length - 1]?.kind;
  return (
    kind === 'lowerAlkalinity' || (kind === 'lowerPh' && input.readings.alkalinity === undefined)
  );
}

/**
 * The plan worked out again with other products. The steps already done stay as they were done.
 * `undefined` when the inputs give no plan.
 */
export function reworkTreatment(treatment: Treatment, input: PlanInput): Treatment | undefined {
  const worked = dosePlan(input);
  if (!worked.ok) return undefined;
  const { done, earlier } = treatment;
  const steps = [
    ...treatment.plan.steps.slice(0, done.length),
    // The steps done before the last retest are not part of the plan worked out from `input`.
    ...worked.plan.steps.slice(done.length - earlier),
  ];
  return store({ ...treatment, input, plan: { ...worked.plan, steps } });
}

/** Marks the next step done now, with the suggested amount. */
export function markDone(treatment: Treatment): Treatment {
  const step = treatment.plan.steps[treatment.done.length];
  if (!step) return treatment;
  const done = { at: Date.now(), ...(step.dose && { amount: step.dose }) };
  return store({ ...treatment, done: [...treatment.done, done] });
}

export function undoLastDone(treatment: Treatment): Treatment {
  return store({ ...treatment, done: treatment.done.slice(0, -1) });
}

export function recordAmount(treatment: Treatment, index: number, amount: Dose): Treatment {
  const done = treatment.done.map((entry, i) => (i === index ? { ...entry, amount } : entry));
  return store({ ...treatment, done });
}

/** When to test again after the step done at `index`, or `undefined` when it has no wait. */
export function retestAt({ plan, done }: Treatment, index: number): number | undefined {
  const entry = done[index];
  const hours = plan.steps[index]?.waitHours;
  return entry && hours ? entry.at + hours * 3_600_000 : undefined;
}
