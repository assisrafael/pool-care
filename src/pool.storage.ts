// The one pool this device remembers.
import { poolVolume, type Pool } from './dosing/volume.ts';
import { load, save } from './storage.ts';

function isPool(value: unknown): value is Pool {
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
  return known && poolVolume(value as Pool) !== undefined;
}

export function loadPool(): Pool | undefined {
  return load('pool', 1, isPool);
}

export function savePool(pool: Pool): void {
  save('pool', 1, pool);
}
