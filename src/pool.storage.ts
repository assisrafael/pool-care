// The one pool this device remembers.
import { poolVolume, type Pool } from './dosing/volume.ts';
import { load, save } from './storage.ts';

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
  return known && flagged && poolVolume(value as Pool) !== undefined;
}

export function loadPool(): Pool | undefined {
  return load('pool', 1, isPool);
}

export function savePool(pool: Pool): void {
  save('pool', 1, pool);
}
