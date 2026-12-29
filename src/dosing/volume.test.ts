import { expect, test } from 'vitest';
import { poolVolume, type Pool } from './volume.ts';

const rectangle = { shape: 'rectangle', length: 8, width: 4, shallow: 1, deep: 1.8 } as const;
const round = { shape: 'round', diameter: 4, shallow: 1, deep: 1.2 } as const;
const oval = { shape: 'oval', length: 6, width: 3, shallow: 1, deep: 1.4 } as const;

test.each([
  ['VOL-RECT', rectangle, 44.8],
  ['VOL-ROUND', round, 13.816],
  ['VOL-OVAL', oval, 16.956],
])('%s worked example', (_id, pool, expected) => {
  expect(poolVolume(pool)).toBeCloseTo(expected, 9);
});

test('a volume typed in litres is turned into m³', () => {
  expect(poolVolume({ shape: 'litres', litres: 30000 })).toBe(30);
});

const bad = [0, -1, Number.NaN, Number.POSITIVE_INFINITY, undefined];

test.each<Pool>([rectangle, round, oval, { shape: 'litres', litres: 1000 }])(
  'a $shape pool with a bad or missing dimension has no volume',
  (pool) => {
    for (const key of Object.keys(pool).filter((name) => name !== 'shape')) {
      for (const value of bad) {
        expect(poolVolume({ ...pool, [key]: value } as Pool)).toBeUndefined();
      }
    }
  },
);

test('two negative sides do not cancel out', () => {
  expect(poolVolume({ ...rectangle, length: -8, width: -4 })).toBeUndefined();
});
