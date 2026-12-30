import type { Language } from './i18n.tsx';

/** A clock time on the 24-hour clock, with the day when it is not today. */
export function clockText(at: number, language: Language): string {
  const date = new Date(at);
  const time = date.toLocaleTimeString(language, {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  if (date.toDateString() === new Date().toDateString()) return time;
  // No wait reaches a week, so the weekday is enough and fits one line.
  return `${date.toLocaleDateString(language, { weekday: 'short' })}, ${time}`;
}
