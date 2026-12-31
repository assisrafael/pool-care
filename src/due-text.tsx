import type { Due } from './due.ts';
import { useMessages } from './i18n.tsx';
import { poolMessages } from './pool.messages.ts';

/** A pool's state in words, when no treatment is in progress. */
export function useDueText({ due, late }: Due): string {
  const text = useMessages(poolMessages);
  if (!due) return text.upToDate(-late);
  if (late === Infinity) return text.neverTested;
  return late === 0 ? text.dueToday : text.daysLate(late);
}
