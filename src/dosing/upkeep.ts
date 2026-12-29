// `P-TRI` upkeep and `R-DRAIN`, docs/DOSING.md.
import { isPositive, roundTablets } from './amounts.ts';

/** One 200 g `P-TRI` tablet per 30 m³, lasting 7 to 10 days. */
export function upkeepTablets(volume: number): number | undefined {
  return isPositive(volume) ? roundTablets(volume / 30) : undefined;
}

/**
 * `R-DRAIN`: the share of the water to replace, from 0 to 1, to bring `current` down to `aim` with
 * new water that reads `fill`. `undefined` when there is nothing to lower or draining cannot reach
 * the aim.
 */
export function drainFraction(current: number, aim: number, fill: number): number | undefined {
  if (!Number.isFinite(current) || !Number.isFinite(fill) || fill < 0) return undefined;
  if (!isPositive(aim) || current <= aim || fill >= aim) return undefined;
  return (current - aim) / (current - fill);
}
