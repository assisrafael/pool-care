import { cleanup, render, screen, within } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { App } from './app.tsx';
import { backupText, readBackup, restoreBackup } from './backup.storage.ts';
import { dueState, loadVisit } from './due.ts';
import { loadHistory, recordTest } from './history.storage.ts';
import { addPool, choosePool, loadPool } from './pool.storage.ts';

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const small = { shape: 'litres', litres: 5000 } as const;
const state = () => document.querySelector('.pool-state p')?.textContent;
const at = (day: number, hour = 9) => vi.setSystemTime(new Date(2026, 2, day, hour));

/** A test of the chosen pool on a day of March. */
function tested(day: number) {
  at(day);
  recordTest(`t${day}`, { volume: 5, readings: { freeChlorine: 2, ph: 7.4 } }, false);
}

beforeEach(() => {
  localStorage.setItem('pool-care:pool:v1', JSON.stringify(small));
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 2, 20, 9) });
});

afterEach(() => vi.useRealTimers());

test('a pool is due when the interval has passed, counted in calendar days', () => {
  expect(dueState()).toMatchObject({ due: true, late: Infinity });
  at(1, 23);
  recordTest('a', { volume: 5, readings: { freeChlorine: 2, ph: 7.4 } }, false);
  at(7, 23);
  expect(dueState()).toMatchObject({ due: false, late: -1 });
  at(8, 0);
  expect(dueState()).toMatchObject({ due: true, late: 0 });
});

test('Home lists the most overdue first, then those with longest to go last', async () => {
  const ids = ['Late1', 'Late5', 'Soon', 'Fresh', 'Today'].map((name) => addPool(name, small)!);
  [12, 8, 15, 19, 13].forEach((day, index) => {
    choosePool(ids[index]!);
    tested(day);
  });
  at(20);
  render(<App />);
  const rows = [...document.querySelectorAll('section')].map((group) => [
    group.querySelector('h2')!.textContent,
    [...group.querySelectorAll('.pool-row')].map((row) => [
      row.querySelector('strong')!.textContent,
      row.querySelector('.row-text span')!.textContent,
    ]),
  ]);
  expect(rows).toEqual([
    [
      'Para testar',
      [
        ['Minha piscina', 'Teste pendente: nunca testada'],
        ['Late5', 'Teste atrasado há 5 dias'],
        ['Late1', 'Teste atrasado há 1 dia'],
        ['Today', 'Teste vence hoje'],
      ],
    ],
    [
      'Em dia',
      [
        ['Soon', 'Em dia: próximo teste em 2 dias'],
        ['Fresh', 'Em dia: próximo teste em 6 dias'],
      ],
    ],
  ]);
});

test('a visit clears due and leaves the last test and the history as they were', async () => {
  tested(1);
  at(20);
  const before = loadHistory();
  const user = userEvent.setup();
  render(<App />);
  expect(state()).toBe('Teste atrasado há 12 dias');
  const last = button('Histórico da piscina').textContent;

  await user.click(button('Visitei hoje, sem teste'));
  expect(state()).toBe('Em dia: próximo teste em 7 dias');
  expect(screen.queryByRole('button', { name: 'Visitei hoje, sem teste' })).toBeNull();
  expect(button('Histórico da piscina').textContent).toBe(last);
  expect(loadHistory()).toEqual(before);
});

test('the interval is changed when editing the pool, and kept in a backup', async () => {
  tested(10);
  at(20);
  const user = userEvent.setup();
  render(<App />);
  await user.click(button('Editar Minha piscina'));
  const days = screen.getByLabelText<HTMLInputElement>('Intervalo entre testes (dias)');
  expect(days.value).toBe('7');
  await user.clear(days);
  await user.type(days, '1,5');
  await user.click(button('Salvar'));
  expect(within(days.parentElement!).getByText(/número inteiro/)).toBeTruthy();
  await user.clear(days);
  await user.type(days, '14');
  await user.click(button('Salvar'));
  expect(await screen.findByText('Em dia: próximo teste em 4 dias')).toBeTruthy();
  cleanup();

  await Promise.resolve();
  localStorage.setItem('pool-care:visit:v1', JSON.stringify(Date.now()));
  const copy = readBackup(backupText());
  if (typeof copy === 'string') throw new Error(copy);
  localStorage.clear();
  expect(restoreBackup(copy)).toBe(true);
  expect(loadPool()?.testDays).toBe(14);
  expect(loadVisit()).toBe(Date.now());
});

test('a backup made before intervals and visits restores with 7 days', () => {
  localStorage.setItem('pool-care:visit:v1', JSON.stringify(Date.now()));
  const old = readBackup(
    JSON.stringify({
      app: 'pool-care',
      version: 3,
      data: { current: 'first', pools: [{ id: 'first', pool: small }] },
    }),
  );
  if (typeof old === 'string') throw new Error(old);
  expect(restoreBackup(old)).toBe(true);
  expect(loadVisit()).toBeUndefined();
  tested(13);
  at(20);
  expect(dueState()).toMatchObject({ due: true, late: 0 });
});
