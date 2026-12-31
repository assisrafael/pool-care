// The history: each test that reached the plan screen, with what was then marked as added. It is kept
// apart from the treatment, so that ending or replacing one keeps it. All of it is keys and numbers,
// so it reads in either language.
import { isCatalogueId, typeOf, type ChosenId, type Dose } from './dosing/dose.ts';
import type { PlanInput } from './dosing/plan.ts';
import { products } from './dosing/products.ts';
import { poolKey } from './pool.storage.ts';
import { load, save } from './storage.ts';

export const measures = ['freeChlorine', 'ph', 'alkalinity', 'cya', 'hardness'] as const;
export type Measure = (typeof measures)[number];

/** A product marked as added; `id` is that of the done step it comes from. */
export interface Addition {
  id: string;
  product: ChosenId;
  /** Left out when it was not said. */
  amount?: Dose;
}

export interface Test {
  id: string;
  /** When its plan was first shown. */
  at: number;
  /** A reading that is not there was not measured. */
  readings: Partial<Record<Measure, number>>;
  added: Addition[];
  /** Whether its plan had steps. Left out of a test saved before this was recorded. */
  needsCorrection?: boolean;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export function isChosen(value: unknown): value is ChosenId {
  if (typeof value !== 'string') return false;
  return isCatalogueId(value) ? typeOf(value) !== undefined : Object.hasOwn(products, value);
}

const isDose = (value: unknown) =>
  isRecord(value) && Number.isFinite(value.amount) && (value.unit === 'g' || value.unit === 'mL');

const isAddition = (value: unknown) =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  isChosen(value.product) &&
  (value.amount === undefined || isDose(value.amount));

export const isTest = (value: unknown): value is Test =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  Number.isFinite(value.at) &&
  isRecord(value.readings) &&
  Object.values(value.readings).every((reading) => Number.isFinite(reading)) &&
  Array.isArray(value.added) &&
  value.added.every(isAddition) &&
  (value.needsCorrection === undefined || typeof value.needsCorrection === 'boolean');

/** In the order they were added. A damaged entry is left out, not the whole history. */
export function loadHistory(poolId?: string): Test[] {
  const isList = (value: unknown): value is unknown[] => Array.isArray(value);
  return load(poolKey('history', poolId), 1, isList)?.filter(isTest) ?? [];
}

export function latestTest(poolId?: string): Test | undefined {
  return loadHistory(poolId).reduce<Test | undefined>(
    (latest, test) => (latest && latest.at > test.at ? latest : test),
    undefined,
  );
}

const store = (tests: Test[], poolId?: string) => save(poolKey('history', poolId), 1, tests);

/** For a plan that has been shown: adds the test, or brings its readings and outcome up to date. */
export function recordTest(id: string, input: PlanInput, needsCorrection: boolean): void {
  const readings: Test['readings'] = {};
  for (const measure of measures) {
    const value = input.readings[measure];
    if (value !== undefined) readings[measure] = value;
  }
  const tests = loadHistory();
  const found = tests.find((test) => test.id === id);
  if (found) Object.assign(found, { readings, needsCorrection });
  else tests.push({ id, at: Date.now(), readings, added: [], needsCorrection });
  store(tests);
}

/** Does nothing when the test is not in the history, such as after it was deleted. */
export function recordAddition(testId: string, addition: Addition): void {
  const tests = loadHistory();
  const test = tests.find(({ id }) => id === testId);
  if (!test) return;
  test.added.push(addition);
  store(tests);
}

/** Changes the amount of an addition, or removes the addition when `change` returns nothing. */
function changeAddition(id: string, change: (addition: Addition) => Addition | undefined): void {
  const tests = loadHistory();
  for (const test of tests) {
    test.added = test.added.flatMap((addition) =>
      addition.id === id ? (change(addition) ?? []) : addition,
    );
  }
  store(tests);
}

export function removeAddition(id: string): void {
  changeAddition(id, () => undefined);
}

export function changeAdditionAmount(id: string, amount: Dose): void {
  changeAddition(id, (addition) => ({ ...addition, amount }));
}

export function deleteTest(id: string, poolId?: string): void {
  store(
    loadHistory(poolId).filter((test) => test.id !== id),
    poolId,
  );
}

/** Puts a deleted test back. */
export function restoreTest(test: Test, poolId?: string): void {
  const tests = loadHistory(poolId);
  if (tests.some(({ id }) => id === test.id)) return;
  // By time, which is the order they were added in.
  const next = tests.findIndex(({ at }) => at > test.at);
  tests.splice(next < 0 ? tests.length : next, 0, test);
  store(tests, poolId);
}
