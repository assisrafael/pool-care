// Removing a pool from the screen that edits it.
import { act, render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import { App } from './app.tsx';
import { backupText } from './backup.storage.ts';
import { dosePlan, type PlanInput } from './dosing/plan.ts';
import { savePicks } from './guide.storage.ts';
import { recordTest } from './history.storage.ts';
import { addPool, choosePool, FIRST_POOL, loadPoolList } from './pool.storage.ts';
import { keepTreatment } from './treatment.storage.ts';

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const query = (name: string | RegExp) => screen.queryByRole('button', { name });
const phoneBack = () => act(() => window.history.back());
const atStart = () => (window.history.state?.steps ?? 0) === 0;
const line = () => document.querySelector('.pool-card strong')?.textContent;
const saved = () => JSON.stringify(Object.entries({ ...localStorage }).sort());
const small = { shape: 'litres', litres: 5000 } as const;

beforeEach(() => {
  localStorage.setItem('pool-care:pool:v1', JSON.stringify({ shape: 'litres', litres: 30000 }));
  localStorage.setItem('pool-care:language:v1', '"en"');
});

/** A history, a treatment and a pick for the chosen pool. */
function use() {
  const input: PlanInput = { volume: 5000, readings: { freeChlorine: 0, ph: 8.2 } };
  const result = dosePlan(input);
  if (!result.ok) throw new Error('no plan');
  recordTest('b', input, true);
  keepTreatment(input, result.plan, 'b');
  savePicks({ algaecide: 'b' });
}

test('with one pool there is no way to remove it', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(button(/^Edit /));
  expect(button('Save')).toBeTruthy();
  expect(query('Remove pool')).toBeNull();
});

test('keeping the pool changes nothing', async () => {
  choosePool(addPool('Spa', small)!);
  use();
  const before = saved();
  const user = userEvent.setup();
  render(<App />);
  await user.click(button(/^Spa/));
  await user.click(button(/^Edit /));
  await user.click(button('Remove pool'));
  expect(screen.getByRole('dialog').textContent).toContain('Remove Spa?');
  await user.click(button('Keep'));

  expect(screen.queryByRole('dialog')).toBeNull();
  expect(button('Save')).toBeTruthy();
  expect(saved()).toBe(before);
});

const rows = () => [...document.querySelectorAll('.pool-row strong')].map((row) => row.textContent);

test('removing a pool from its page shows Home, with no way back to it', async () => {
  addPool('Zulu', { shape: 'litres', litres: 9000 });
  addPool('Alpha', { shape: 'litres', litres: 7000 });
  const id = addPool('Spa', small)!;
  choosePool(id);
  use();
  const user = userEvent.setup();
  render(<App />);
  await user.click(button(/^Spa/));
  await user.click(button(/^Edit /));
  await user.click(button('Remove pool'));
  await user.click(button('Remove'));

  expect(rows()).toEqual(['Alpha', 'My pool', 'Zulu']);
  expect(atStart()).toBe(true);
  expect(Object.keys({ ...localStorage }).filter((key) => key.includes(id))).toEqual([]);
  expect(backupText()).not.toContain(id);
  await phoneBack();
  expect(query('Save')).toBeNull();
});

test('removing all but one pool shows the page of the one left', async () => {
  addPool('Spa', small);
  const user = userEvent.setup();
  render(<App />);
  await user.click(button(/^Spa/));
  await user.click(button('Edit Spa'));
  await user.click(button('Remove pool'));
  await user.click(button('Remove'));

  expect(screen.queryByRole('dialog')).toBeNull();
  expect(atStart()).toBe(true);
  expect(loadPoolList()).toEqual({ current: FIRST_POOL, pools: [{ id: FIRST_POOL }] });
  expect(line()).toBe('30.0 m³');
  await phoneBack();
  expect(query('Save')).toBeNull();
});

test('a pool the device cannot remove stays, and says so', async () => {
  addPool('Spa', small);
  const user = userEvent.setup();
  render(<App />);
  await user.click(button(/^Spa/));
  await user.click(button(/^Edit /));
  await user.click(button('Remove pool'));
  const before = saved();
  vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
    throw new Error('full');
  });
  await user.click(button('Remove'));

  expect(screen.getByRole('alert').textContent).toContain('could not be removed');
  expect(saved()).toBe(before);
  vi.restoreAllMocks();
});
