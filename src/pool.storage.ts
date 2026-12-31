// The pools this device remembers, and which one is chosen. Each pool has its size and shape, history,
// treatment and green water picks under keys of its own, and its product list when it has one. The first pool uses the names from before
// there could be several, so the data already on a device is its data, without being moved.
import { poolVolume, type Pool } from './dosing/volume.ts';
import { load, newId, remove, save, savedNames } from './storage.ts';

export function isPool(value: unknown): value is Pool {
  if (typeof value !== 'object' || value === null) return false;
  const pool = value as Record<string, unknown>;
  const numbers = (...keys: string[]) => keys.every((key) => typeof pool[key] === 'number');
  const known =
    pool.shape === 'litres'
      ? numbers('litres')
      : pool.shape === 'round'
        ? numbers('diameter', 'shallow', 'deep')
        : (pool.shape === 'rectangle' || pool.shape === 'oval') &&
          numbers('length', 'width', 'shallow', 'deep');
  // Pools saved before the flag existed do not have it.
  const flagged = pool.indoor === undefined || typeof pool.indoor === 'boolean';
  // Left out when it is the default.
  const days = pool.testDays;
  const timed = days === undefined || (Number.isInteger(days) && (days as number) > 0);
  return known && flagged && timed && poolVolume(value as Pool) !== undefined;
}

export const FIRST_POOL = 'first';

/** The names of what is saved for each pool. */
export const poolParts = [
  'pool',
  'history',
  'treatment',
  'guide-picks',
  'own-products',
  'visit',
] as const;
export type PoolPart = (typeof poolParts)[number];

export interface PoolEntry {
  id: string;
  /** Left out of a pool that was given none, which shows as `defaultName` of the pool messages. */
  name?: string;
}

export interface PoolList {
  current: string;
  pools: PoolEntry[];
}

export const isPoolId = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-z0-9-]+$/.test(value);

function isEntry(value: unknown): value is PoolEntry {
  if (typeof value !== 'object' || value === null) return false;
  const { id, name } = value as Record<string, unknown>;
  return isPoolId(id) && (name === undefined || typeof name === 'string');
}

const isList = (value: unknown): value is { current?: unknown; pools: unknown[] } =>
  typeof value === 'object' && value !== null && Array.isArray((value as PoolList).pools);

/** The name that the data of one pool is saved under. */
export function partName(part: PoolPart, id: string): string {
  return id === FIRST_POOL ? part : `${part}@${id}`;
}

/**
 * Nothing is saved while there is only the first pool, with no name. A damaged entry is left out,
 * not the whole list.
 */
export function loadPoolList(): PoolList {
  const saved = load('pools', 1, isList);
  const pools = saved?.pools.filter(isEntry) ?? [];
  if (pools.length === 0) return { current: FIRST_POOL, pools: [{ id: FIRST_POOL }] };
  const chosen = pools.find(({ id }) => id === saved?.current) ?? pools[0]!;
  return { current: chosen.id, pools };
}

const storeList = (list: PoolList) => save('pools', 1, list);

/** The name that data of the current pool, or of the pool given, is saved under. */
export function poolKey(part: PoolPart, id = loadPoolList().current): string {
  return partName(part, id);
}

export function loadPool(id?: string): Pool | undefined {
  return load(poolKey('pool', id), 1, isPool);
}

export function savePool(pool: Pool): void {
  save(poolKey('pool'), 1, pool);
}

export interface SavedPool extends PoolEntry {
  /** Not there before it is described, or when what was saved is damaged. */
  pool?: Pool;
}

export function listPools(): SavedPool[] {
  return loadPoolList().pools.map((entry) => {
    const pool = loadPool(entry.id);
    return { ...entry, ...(pool && { pool }) };
  });
}

const named = (id: string, name: string): PoolEntry => ({
  id,
  ...(name.trim() && { name: name.trim() }),
});

/**
 * Adds a pool without choosing it, and gives its id. `undefined` when it could not be stored. On a
 * device with nothing saved, it takes the place of the first pool.
 */
export function addPool(name: string, pool: Pool): string | undefined {
  const { current, pools } = loadPoolList();
  const used =
    pools.length > 1 ||
    pools[0]!.id !== FIRST_POOL ||
    pools[0]!.name !== undefined ||
    savedNames(1).some((saved) => poolParts.some((part) => part === saved));
  const id = newId();
  if (!save(partName('pool', id), 1, pool)) return undefined;
  const list = used
    ? { current, pools: [...pools, named(id, name)] }
    : { current: id, pools: [named(id, name)] };
  if (storeList(list)) return id;
  remove(partName('pool', id), 1);
  return undefined;
}

/** Changes the name, the size and shape, or both. An empty name takes the name away. */
export function changePool(id: string, change: { name?: string; pool?: Pool }): boolean {
  const list = loadPoolList();
  if (!list.pools.some((entry) => entry.id === id)) return false;
  const { name, pool } = change;
  if (pool && !save(partName('pool', id), 1, pool)) return false;
  if (name === undefined) return true;
  const pools = list.pools.map((entry) => (entry.id === id ? named(id, name) : entry));
  return storeList({ ...list, pools });
}

export function choosePool(id: string): boolean {
  const list = loadPoolList();
  return list.pools.some((entry) => entry.id === id) && storeList({ ...list, current: id });
}

/**
 * Removes a pool with all its data. The only pool stays. When the chosen one goes, `next` is chosen,
 * or the first of the others when it is not given.
 */
export function removePool(id: string, next?: string): boolean {
  const { current, pools } = loadPoolList();
  const rest = pools.filter((entry) => entry.id !== id);
  if (rest.length === 0 || rest.length === pools.length) return false;
  const chosen =
    current === id ? (rest.find((entry) => entry.id === next) ?? rest[0]!).id : current;
  if (!storeList({ current: chosen, pools: rest })) return false;
  poolParts.forEach((part) => remove(partName(part, id), 1));
  return true;
}
