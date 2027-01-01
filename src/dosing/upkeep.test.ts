// `R-24`, the routine chlorine dose: the worked examples `EX-16` to `EX-20` and the table of
// docs/DOSING.md.
import { expect, test } from 'vitest';
import { routineChlorine } from './upkeep.ts';

const volume = 44.8;
const grams = (amount: number, every?: 'day' | 'otherDay') => ({
  kind: 'amount',
  dose: { amount, unit: 'g' },
  every,
});
const tablets = (count: number, tabletGrams: number, lastsDays?: [number, number]) => ({
  kind: 'tablets',
  tablets: count,
  tabletGrams,
  lastsDays,
});

test.each([
  ['EX-16', 'PROD-GENCO-LE', grams(134, 'day')],
  ['EX-17', 'PROD-HTH-TRADICIONAL', grams(179, 'otherDay')],
  ['EX-18', 'PROD-GENCO-T200', { ...tablets(2, 200, [7, 10]), heatedExtraPercent: 50 }],
  ['EX-19', 'PROD-HTH-SMART', { kind: 'none' }],
] as const)('%s: %s', (_, id, expected) => {
  expect(routineChlorine(id, volume, { freeChlorine: 2, cya: 40, hardness: 300 })).toEqual(
    expected,
  );
});

test('EX-20: stabilised chlorine with high cyanuric acid has no amount', () => {
  expect(routineChlorine('PROD-GENCO-LE', volume, { cya: 60 })).toEqual({
    kind: 'blocked',
    reasons: ['cyaHigh'],
  });
});

test.each([
  ['PROD-GENCO-GENCLOR', grams(90, 'day')],
  ['PROD-GENCO-POOLTRAT', grams(134, 'day')],
  ['PROD-GENCO-TAB3EM1', { ...tablets(2, 200, [7, 10]), heatedExtraPercent: 50 }],
  ['PROD-GENCO-T20', { ...tablets(14, 20, [3, 4]), heatedExtraPercent: 50 }],
  ['PROD-HTH-10EM1', grams(197, 'otherDay')],
  ['PROD-HTH-DICLORO', grams(179, 'otherDay')],
  ['PROD-HIDROAZUL-DICLORO', grams(90, 'otherDay')],
  ['PROD-HIDROALL-HIDROSAN', grams(179)],
  ['PROD-HIDROALL-HIDROSAN5', grams(179)],
  ['PROD-HIDROALL-MAXDICLORO', grams(179)],
  ['PROD-HIDROALL-MAXHIPO', grams(179)],
  ['PROD-HIDROALL-PAST5', tablets(2, 200)],
  ['PROD-HIDROALL-MAXTRICLORO', tablets(2, 200)],
  ['P-CAH', { kind: 'none' }],
  ['P-DIC', { kind: 'none' }],
  ['P-LIQ', { kind: 'none' }],
  ['P-TRI', tablets(2, 200, [7, 10])],
] as const)('%s', (id, expected) => {
  expect(routineChlorine(id, volume)).toEqual(expected);
});

test('a reading on a limit blocks nothing', () => {
  const readings = { freeChlorine: 3, cya: 50, hardness: 400 };
  expect(routineChlorine('PROD-GENCO-LE', volume, readings).kind).toBe('amount');
  expect(routineChlorine('PROD-GENCO-POOLTRAT', volume, readings).kind).toBe('amount');
});

test.each([
  ['PROD-HTH-SMART', { freeChlorine: 4 }, ['chlorineHigh']],
  ['P-TRI', { cya: 51 }, ['cyaHigh']],
  ['PROD-GENCO-POOLTRAT', { hardness: 401 }, ['hardnessHigh']],
  ['P-CAH', { freeChlorine: 4, hardness: 500 }, ['chlorineHigh', 'hardnessHigh']],
] as const)('%s with %o is not to be added', (id, readings, reasons) => {
  expect(routineChlorine(id, volume, readings)).toEqual({ kind: 'blocked', reasons });
});
