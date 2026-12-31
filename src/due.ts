// When each pool is due for a test: its interval counted, in calendar days, from the last test in the
// history or the last visit without one.
import { latestTest } from './history.storage.ts';
import { loadPool, poolKey } from './pool.storage.ts';
import { load, save } from './storage.ts';

export const DEFAULT_TEST_DAYS = 7;

/** When the pool was last visited without a test. */
export const isVisit = (value: unknown): value is number => Number.isFinite(value);

export function loadVisit(poolId?: string): number | undefined {
  return load(poolKey('visit', poolId), 1, isVisit);
}

/** Records a visit to the chosen pool now. False when storage refused it. */
export function recordVisit(): boolean {
  return save(poolKey('visit'), 1, Date.now());
}

/** Midnight UTC of the local date, so that a change of clocks does not add or take a day. */
function day(at: number): number {
  const date = new Date(at);
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
}

export interface Due {
  due: boolean;
  /**
   * Days past the day the test is due, negative while there are days to go. Infinite for a pool
   * never tested nor visited, which makes it the most overdue.
   */
  late: number;
  /** A test or a visit today: the count has just started. */
  today: boolean;
}

export function dueState(poolId?: string): Due {
  const counted = [latestTest(poolId)?.at, loadVisit(poolId)].filter((at) => at !== undefined);
  if (counted.length === 0) return { due: true, late: Infinity, today: false };
  const since = Math.round((day(Date.now()) - day(Math.max(...counted))) / 86_400_000);
  const late = since - (loadPool(poolId)?.testDays ?? DEFAULT_TEST_DAYS);
  return { due: late >= 0, late, today: since <= 0 };
}
