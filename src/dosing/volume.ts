// Pool volume, docs/DOSING.md "Pool volume". Lengths in metres, volumes in m³.
import { isPositive } from './amounts.ts';

interface Depths {
  /** Depth of the water, not the height of the wall. */
  shallow: number;
  deep: number;
}

export type Pool = {
  /** Out of the sun. Missing means outdoor. */
  indoor?: boolean;
  /** Days between tests. Left out when it is the default. */
  testDays?: number;
} & (
  | ({ shape: 'rectangle' | 'oval'; length: number; width: number } & Depths)
  | ({ shape: 'round'; diameter: number } & Depths)
  | { shape: 'litres'; litres: number }
);

/** The factor of `VOL-ROUND` and `VOL-OVAL`. */
const ROUNDED = 0.785;

function volume(pool: Pool): number | undefined {
  if (pool.shape === 'litres') {
    return isPositive(pool.litres) ? pool.litres / 1000 : undefined;
  }
  const { shallow, deep } = pool;
  const sides = pool.shape === 'round' ? [pool.diameter, pool.diameter] : [pool.length, pool.width];
  if (![...sides, shallow, deep].every(isPositive)) return undefined;
  const area = sides.reduce((product, side) => product * side, 1);
  const depth = (shallow + deep) / 2;
  // VOL-RECT, VOL-ROUND, VOL-OVAL
  return area * depth * (pool.shape === 'rectangle' ? 1 : ROUNDED);
}

/**
 * The volume in m³, not rounded. `undefined` when a dimension is missing, zero, negative or not a
 * number.
 */
export function poolVolume(pool: Pool): number | undefined {
  const result = volume(pool);
  return isPositive(result) ? result : undefined;
}
