// `P-TRI` upkeep, the routine chlorine dose (`R-24`) and `R-DRAIN`, docs/DOSING.md.
import { isPositive, roundAmount, roundTablets } from './amounts.ts';
import { catalogue, type Figure, type LabelDose } from './catalogue.ts';
import { isCatalogueId, labelTablets, typeOf, type ChosenId, type Dose } from './dose.ts';

/** One 200 g `P-TRI` tablet per 30 m³, lasting 7 to 10 days. */
export function upkeepTablets(volume: number): number | undefined {
  return isPositive(volume) ? roundTablets(volume / 30) : undefined;
}

/** Why a chlorine that suits good water must not be added now. */
export type RoutineBlock = 'chlorineHigh' | 'cyaHigh' | 'hardnessHigh';

/** How often the label says to repeat a dose. */
export type Frequency = NonNullable<Extract<LabelDose, { kind: 'volume' }>['every']>;

export type Routine =
  | { kind: 'blocked'; reasons: RoutineBlock[] }
  /** No dose is published for this chlorine, and none is estimated. */
  | { kind: 'none' }
  | { kind: 'amount'; dose: Dose; every?: Frequency }
  | {
      kind: 'tablets';
      tablets: number;
      tabletGrams: number;
      /** How long a tablet lasts, when the label says. */
      lastsDays?: Figure;
      heatedExtraPercent?: number;
    };

/**
 * `R-24`: the dose of `id` that keeps good water good in a pool of `volume` m³. It is what the
 * label says: the readings only decide whether the chlorine may be added at all.
 */
export function routineChlorine(
  id: ChosenId,
  volume: number,
  readings: { freeChlorine?: number; cya?: number; hardness?: number } = {},
): Routine {
  const type = typeOf(id);
  const { freeChlorine = 0, cya = 0, hardness = 0 } = readings;
  const reasons: RoutineBlock[] = [];
  if (freeChlorine > 3) reasons.push('chlorineHigh');
  if (cya > 50 && (type === 'P-DIC' || type === 'P-TRI')) reasons.push('cyaHigh');
  if (hardness > 400 && type === 'P-CAH') reasons.push('hardnessHigh');
  if (reasons.length > 0) return { kind: 'blocked', reasons };
  if (!isPositive(volume)) return { kind: 'none' };

  if (!isCatalogueId(id)) {
    // Only the tablets have a figure among the generic types.
    if (id !== 'P-TRI') return { kind: 'none' };
    return {
      kind: 'tablets',
      tablets: upkeepTablets(volume)!,
      tabletGrams: 200,
      lastsDays: [7, 10],
    };
  }
  for (const label of catalogue[id].doses) {
    if (label.kind === 'tablets') {
      const { tabletGrams, lastsDays, heatedExtraPercent } = label;
      const tablets = labelTablets(id, volume)!;
      return { kind: 'tablets', tablets, tabletGrams, lastsDays, heatedExtraPercent };
    }
    if (label.kind === 'volume') {
      // A range shows its lower end.
      const rate = typeof label.amount === 'number' ? label.amount : label.amount[0];
      const dose = { amount: roundAmount(rate * volume), unit: label.unit };
      return { kind: 'amount', dose, every: label.every };
    }
  }
  return { kind: 'none' };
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
