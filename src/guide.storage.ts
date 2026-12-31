// The algaecide and flocculant last picked in the green water guide.
import { poolKey } from './pool.storage.ts';
import { load, save } from './storage.ts';

/** An id that is no longer offered is ignored by the guide. */
export type Picks = Partial<Record<'algaecide' | 'flocculant', string>>;

export function isPicks(value: unknown): value is Picks {
  if (typeof value !== 'object' || value === null) return false;
  return Object.values(value).every((id) => typeof id === 'string');
}

export function loadPicks(poolId?: string): Picks {
  return load(poolKey('guide-picks', poolId), 1, isPicks) ?? {};
}

export function savePicks(picks: Picks): void {
  save(poolKey('guide-picks'), 1, picks);
}
