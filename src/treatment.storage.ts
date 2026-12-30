// The treatment in progress: the last plan shown that has something to do. The inputs are kept to
// work the plan out again when a product is switched, and the plan itself so that an app update
// does not change its amounts. Both are keys and numbers, so they read in either language.
import { isCatalogueId, typeOf } from './dosing/dose.ts';
import { dosePlan, type Plan, type PlanInput } from './dosing/plan.ts';
import { products } from './dosing/products.ts';
import { readingsMessages } from './readings.messages.ts';
import { load, remove, save } from './storage.ts';

export interface Treatment {
  input: PlanInput;
  plan: Plan;
}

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

const isStep = shape({
  kind: keyOf(words.steps),
  product: optional(isProduct),
  catalogueId: optional((value) => isChosen(value) && isCatalogueId(value as string)),
  way: optional(keyOf(words.ways)),
  options: optional(listOf(isChosen)),
  dose: optional(shape({ amount: isNumber, unit: oneOf('g', 'mL') })),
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
});

function isTreatment(value: unknown): value is Treatment {
  // The inputs must also still give a plan, for the product switch.
  return isTreatmentShape(value) && dosePlan((value as Treatment).input).ok;
}

export function loadTreatment(): Treatment | undefined {
  return load('treatment', 1, isTreatment);
}

export function endTreatment(): void {
  remove('treatment', 1);
}

/** For a plan that has been shown: it replaces the one kept, and one with nothing to do ends it. */
export function keepTreatment(input: PlanInput, plan: Plan): void {
  if (plan.steps.length > 0) save('treatment', 1, { input, plan });
  else endTreatment();
}
