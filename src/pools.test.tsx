import { cleanup, render, screen } from '@testing-library/preact';
import { afterEach, expect, test, vi } from 'vitest';
import { App } from './app.tsx';
import { backupText, readBackup, restoreBackup } from './backup.storage.ts';
import { dosePlan, type PlanInput } from './dosing/plan.ts';
import { loadPicks, savePicks } from './guide.storage.ts';
import { loadHistory, recordTest } from './history.storage.ts';
import {
  addPool,
  changePool,
  choosePool,
  FIRST_POOL,
  listPools,
  loadPool,
  loadPoolList,
  removePool,
  savePool,
} from './pool.storage.ts';
import { keepTreatment, loadTreatment, markDone } from './treatment.storage.ts';

afterEach(() => {
  vi.restoreAllMocks();
});

const big = { shape: 'litres', litres: 30000 } as const;
const small = { shape: 'litres', litres: 5000 } as const;

const saved = () =>
  Object.fromEntries(
    Object.keys({ ...localStorage })
      .sort()
      .map((key) => [key, localStorage.getItem(key)]),
  );

/** A history, a treatment with a step done and a pick, for the current pool. */
function use(test: string, volume: number) {
  const input: PlanInput = { volume, readings: { freeChlorine: 0, ph: 8.2 } };
  const result = dosePlan(input);
  if (!result.ok) throw new Error('no plan');
  recordTest(test, input, true);
  markDone(keepTreatment(input, result.plan, test));
  savePicks({ algaecide: test });
}

const ownData = () => ({
  pool: loadPool(),
  tests: loadHistory().map(({ id, added }) => [id, added.length]),
  treatment: loadTreatment()?.test,
  picks: loadPicks(),
});

/** The first pool as saved before there could be several, and a second one. */
function two() {
  savePool(big);
  use('a', 30000);
  const id = addPool(' Spa ', small)!;
  choosePool(id);
  use('b', 5000);
  return id;
}

const restoreText = (text: string) => {
  const data = readBackup(text);
  if (typeof data === 'string') throw new Error(data);
  return restoreBackup(data);
};

test('data saved before there were several pools is the first pool, and is not moved', () => {
  savePool(big);
  use('a', 30000);
  localStorage.setItem('pool-care:language:v1', '"en"');
  const before = saved();

  expect(listPools()).toEqual([{ id: FIRST_POOL, pool: big }]);
  expect(loadPoolList().current).toBe(FIRST_POOL);
  render(<App />);
  expect(screen.getByText('Treatment in progress')).toBeTruthy();
  expect(saved()).toEqual(before);
});

test('each pool has its own data, and the chosen one is remembered', () => {
  const id = two();

  expect(listPools()).toEqual([
    { id: FIRST_POOL, pool: big },
    { id, name: 'Spa', pool: small },
  ]);
  expect(ownData()).toEqual({
    pool: small,
    tests: [['b', 1]],
    treatment: 'b',
    picks: { algaecide: 'b' },
  });
  choosePool(FIRST_POOL);
  cleanup();
  expect(ownData()).toEqual({
    pool: big,
    tests: [['a', 1]],
    treatment: 'a',
    picks: { algaecide: 'a' },
  });
});

test('a pool can be changed and removed, and the only one stays', () => {
  const id = two();

  expect(changePool(id, { name: '', pool: big })).toBe(true);
  expect(listPools()[1]).toEqual({ id, pool: big });
  expect(removePool(id)).toBe(true);
  expect(loadPoolList()).toEqual({ current: FIRST_POOL, pools: [{ id: FIRST_POOL }] });
  expect(Object.keys(saved()).filter((key) => key.includes('@'))).toEqual([]);
  expect(removePool(FIRST_POOL)).toBe(false);
  expect(choosePool(id)).toBe(false);
  expect(changePool(id, { name: 'x' })).toBe(false);
});

test('on a device with nothing saved, the pool added is the only one', () => {
  const id = addPool('Spa', small)!;

  expect(listPools()).toEqual([{ id, name: 'Spa', pool: small }]);
  expect(loadPool()).toEqual(small);
});

test('a damaged pool does not take the others with it', () => {
  const id = two();
  localStorage.setItem('pool-care:pool:v1', 'broken');
  const list = JSON.parse(localStorage.getItem('pool-care:pools:v1')!) as { pools: unknown[] };
  list.pools.push({ id: 5 });
  localStorage.setItem('pool-care:pools:v1', JSON.stringify(list));

  expect(listPools()).toEqual([{ id: FIRST_POOL }, { id, name: 'Spa', pool: small }]);
  choosePool(FIRST_POOL);
  expect(loadHistory()).toHaveLength(1);
});

test('nothing changes when storage refuses a new pool', () => {
  savePool(big);
  use('a', 30000);
  const before = saved();
  const set = localStorage.setItem.bind(localStorage);
  vi.spyOn(localStorage, 'setItem').mockImplementation((key, value) => {
    if (key === 'pool-care:pools:v1') throw new Error('full');
    set(key, value);
  });

  expect(addPool('Spa', small)).toBeUndefined();
  expect(saved()).toEqual(before);
  expect(ownData().pool).toEqual(big);
});

test('a backup restores every pool and the chosen one, and clears the others', () => {
  const id = two();
  // A restore writes the shared list of products even when nothing was added.
  localStorage.setItem('pool-care:products:v1', '{}');
  const before = saved();
  const text = backupText();
  addPool('Extra', big);
  choosePool(FIRST_POOL);
  removePool(id);

  expect(restoreText(text)).toBe(true);
  expect(saved()).toEqual(before);
});

test('a backup made before there were several pools becomes a single pool', () => {
  savePool(big);
  use('a', 30000);
  for (const [name, value] of Object.entries({
    products: { phDown: ['PROD-HTH-REDUTOR'] },
    language: 'en',
    theme: 'dark',
  })) {
    localStorage.setItem(`pool-care:${name}:v1`, JSON.stringify(value));
  }
  const before = saved();
  // A file of version 1 holds each saved value under its name.
  const data = Object.fromEntries(
    Object.entries(before).map(([key, text]) => [key.split(':')[1]!, JSON.parse(text!) as unknown]),
  );
  localStorage.clear();
  two();

  expect(restoreText(JSON.stringify({ app: 'pool-care', version: 1, data }))).toBe(true);
  expect(saved()).toEqual(before);
});

const first = { id: FIRST_POOL, pool: big };

test.each([
  ['no pools', { current: FIRST_POOL, pools: [] }],
  ['a chosen pool that is not there', { current: 'x', pools: [first] }],
  ['the same pool twice', { current: FIRST_POOL, pools: [first, first] }],
  ['a bad id', { current: 'a@b', pools: [{ id: 'a@b' }] }],
  ['a damaged pool', { current: FIRST_POOL, pools: [{ id: FIRST_POOL, pool: {} }] }],
  ['an unknown value', { current: FIRST_POOL, pools: [{ ...first, other: 1 }] }],
])('a backup with %s is refused', (_, data) => {
  expect(readBackup(JSON.stringify({ app: 'pool-care', version: 2, data }))).toBe('invalid');
});
