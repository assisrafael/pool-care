// The algaecide and flocculant last picked in the green water guide.
import { load, save } from './storage.ts';

/** An id that is no longer offered is ignored by the guide. */
export type Picks = Partial<Record<'algaecide' | 'flocculant', string>>;

export function isPicks(value: unknown): value is Picks {
  if (typeof value !== 'object' || value === null) return false;
  return Object.values(value).every((id) => typeof id === 'string');
}

export function loadPicks(): Picks {
  return load('guide-picks', 1, isPicks) ?? {};
}

export function savePicks(picks: Picks): void {
  save('guide-picks', 1, picks);
}
