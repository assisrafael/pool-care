// The backup file: everything the owner has saved, as one JSON text. What belongs to this device
// alone, such as the dismissed install banner, is left out.
import { isVisit, loadVisit } from './due.ts';
import { loadPicks, isPicks } from './guide.storage.ts';
import { isTest, loadHistory } from './history.storage.ts';
import { isLanguage } from './i18n.tsx';
import {
  FIRST_POOL,
  isPool,
  isPoolId,
  loadPool,
  loadPoolList,
  partName,
  poolParts,
  type PoolPart,
} from './pool.storage.ts';
import { loadOwnChoices, loadSharedChoices } from './products.storage.ts';
import { load, replaceAll, savedNames } from './storage.ts';
import { isTheme } from './theme.tsx';
import { isTreatment, loadTreatment } from './treatment.storage.ts';

const APP = 'pool-care';
/** Raise it when the file changes shape, such as when a saved value gets a new version. */
const FILE_VERSION = 5;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

type Check = (value: unknown) => boolean;

/**
 * What the file holds, under the names it is saved with. `read` gives the value to put in the file,
 * and `isValid` is the check made when the app loads it.
 */
const shared: Record<string, { read: () => unknown; isValid: Check }> = {
  // A product the app no longer has is left out on load, so it does not spoil the file.
  products: { read: loadSharedChoices, isValid: isRecord },
  language: { read: () => load('language', 1, isLanguage), isValid: isLanguage },
  theme: { read: () => load('theme', 1, isTheme), isValid: isTheme },
};

/** The same, for what each pool has. */
const perPool: Record<PoolPart, { read: (id: string) => unknown; isValid: Check }> = {
  pool: { read: loadPool, isValid: isPool },
  'guide-picks': { read: loadPicks, isValid: isPicks },
  history: {
    read: loadHistory,
    isValid: (value) => Array.isArray(value) && value.every(isTest),
  },
  treatment: { read: loadTreatment, isValid: isTreatment },
  // Only a pool with a list of its own has it.
  'own-products': { read: loadOwnChoices, isValid: isRecord },
  visit: { read: loadVisit, isValid: isVisit },
};

/** A pool in the file: its id, its name if it has one, and its parts. */
type FilePool = { id: string; name?: string } & Partial<Record<PoolPart, unknown>>;

export interface Backup {
  shared: Record<string, unknown>;
  current: string;
  pools: FilePool[];
}

/** The text of a backup file of what is saved now. */
export function backupText(): string {
  const { current, pools } = loadPoolList();
  // A value that is not there is left out by `stringify`.
  const data = {
    ...Object.fromEntries(Object.entries(shared).map(([name, { read }]) => [name, read()])),
    current,
    pools: pools.map((entry) => ({
      ...entry,
      ...Object.fromEntries(poolParts.map((part) => [part, perPool[part].read(entry.id)])),
    })),
  };
  return JSON.stringify({ app: APP, version: FILE_VERSION, data });
}

/** Every value is known by its name and passes its check. */
const allValid = (values: Record<string, unknown>, checks: Record<string, { isValid: Check }>) =>
  Object.entries(values).every(
    ([name, value]) => Object.hasOwn(checks, name) && checks[name]!.isValid(value),
  );

const isFilePool = (value: unknown): value is FilePool => {
  if (!isRecord(value)) return false;
  const { id, name, ...parts } = value;
  return (
    isPoolId(id) && (name === undefined || typeof name === 'string') && allValid(parts, perPool)
  );
};

/** The data of a file of the current version, or `undefined` when it is damaged. */
function fromCurrent(data: Record<string, unknown>): Backup | undefined {
  const { current, pools, ...rest } = data;
  if (!Array.isArray(pools) || !pools.every(isFilePool) || !allValid(rest, shared))
    return undefined;
  const ids = pools.map(({ id }) => id);
  if (new Set(ids).size !== ids.length || !ids.includes(current as string)) return undefined;
  return { shared: rest, current: current as string, pools };
}

/** Version 1 was made when there was one pool: its parts are beside the shared values. */
function fromSingle(data: Record<string, unknown>): Backup | undefined {
  const entries = Object.entries(data);
  const isPart = ([name]: [string, unknown]) => Object.hasOwn(perPool, name);
  const rest = Object.fromEntries(entries.filter((entry) => !isPart(entry)));
  const pool = { id: FIRST_POOL, ...Object.fromEntries(entries.filter(isPart)) };
  return allValid(rest, shared) && isFilePool(pool)
    ? { shared: rest, current: FIRST_POOL, pools: [pool] }
    : undefined;
}

/**
 * The data of a backup file. `'invalid'` when the text is damaged or not from this app, and
 * `'version'` when it is from this app in a form that is not known.
 */
export function readBackup(text: string): Backup | 'invalid' | 'version' {
  try {
    const file: unknown = JSON.parse(text);
    if (!isRecord(file) || file.app !== APP) return 'invalid';
    // Versions 2 to 4 differ only in what they cannot have: visits, lists of a pool's own, and
    // routine doses.
    if (![1, 2, 3, 4, FILE_VERSION].includes(file.version as number)) return 'version';
    const { data } = file;
    if (!isRecord(data)) return 'invalid';
    return (file.version === 1 ? fromSingle(data) : fromCurrent(data)) ?? 'invalid';
  } catch {
    return 'invalid';
  }
}

/** Replaces all the saved data with that of the file. False when it could not be stored. */
export function restoreBackup({ shared: values, current, pools }: Backup): boolean {
  const next = new Map<string, unknown>();
  // What is saved for pools that are not in the file is cleared.
  for (const name of savedNames(1)) {
    if (poolParts.some((part) => name.startsWith(`${part}@`))) next.set(name, undefined);
  }
  for (const part of poolParts) next.set(part, undefined);
  for (const name of Object.keys(shared)) next.set(name, values[name]);
  for (const pool of pools) {
    for (const part of poolParts) next.set(partName(part, pool.id), pool[part]);
  }
  // One first pool with no name needs no list.
  const [first] = pools;
  const single = pools.length === 1 && first!.id === FIRST_POOL && first!.name === undefined;
  const list = { current, pools: pools.map(({ id, name }) => ({ id, name })) };
  next.set('pools', single ? undefined : list);
  return replaceAll([...next].map(([name, value]) => ({ name, version: 1, value })));
}
