// Home with several pools, the page of each and the history of them all.
import { act, render, screen, within } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test } from 'vitest';
import { App } from './app.tsx';
import { dosePlan } from './dosing/plan.ts';
import { loadHistory, recordTest } from './history.storage.ts';
import { addPool, choosePool, FIRST_POOL, listPools } from './pool.storage.ts';
import { keepTreatment, markDone } from './treatment.storage.ts';

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const query = (name: string | RegExp) => screen.queryByRole('button', { name });
const field = (name: string) => screen.getByLabelText<HTMLInputElement>(name);
const title = () => screen.getByRole('heading', { level: 1 }).textContent;
const tabs = () => screen.queryByRole('navigation', { name: 'Seções' });
const phoneBack = () => act(() => window.history.back());
const steps = () => window.history.state?.steps ?? 0;
const rows = () => [...document.querySelectorAll('.pool-row strong')].map((row) => row.textContent);
const small = { shape: 'litres', litres: 5000 } as const;

type User = ReturnType<typeof userEvent.setup>;

beforeEach(() => {
  localStorage.setItem('pool-care:pool:v1', JSON.stringify({ shape: 'litres', litres: 30000 }));
});

async function addSpa(user: User) {
  await user.click(button('Adicionar piscina'));
  await user.type(field('Nome'), 'Spa');
  await user.click(screen.getByRole('radio', { name: 'Sei o volume em litros' }));
  await user.type(field('Volume (litros)'), '5000');
  await user.click(button('Salvar'));
}

/** A treatment for the chosen pool, with its first step done when `waiting`. */
function treat(waiting: boolean) {
  const input = { volume: 5, readings: { freeChlorine: 0, ph: 8.2 } };
  const result = dosePlan(input);
  if (!result.ok) throw new Error('no plan');
  const treatment = keepTreatment(input, result.plan);
  if (waiting) markDone(treatment);
}

const tested = (id: string) =>
  recordTest(id, { volume: 5, readings: { freeChlorine: 2, ph: 7.4 } }, false);

test('adding a second pool opens its page, and Home then lists both', async () => {
  const user = userEvent.setup();
  render(<App />);
  await addSpa(user);

  expect(title()).toBe('Spa');
  expect(tabs()).toBeNull();
  expect(query('Configurações')).toBeNull();
  expect(steps()).toBe(1);
  await phoneBack();
  expect(title()).toBe('Pool Care');
  expect(rows()).toEqual(['Minha piscina', 'Spa']);
  expect(button('Configurações')).toBeTruthy();
  expect(button('Adicionar piscina')).toBeTruthy();
  expect(tabs()).toBeTruthy();
});

test('Home groups the pools, and reopening shows it whichever pool was chosen', () => {
  const zoo = addPool('Zoo', small)!;
  const bar = addPool('bar', small)!;
  const abel = addPool('Ábel', small)!;
  choosePool(zoo);
  treat(true);
  choosePool(bar);
  treat(false);
  choosePool(abel);
  tested('a');
  render(<App />);

  expect(screen.getAllByRole('heading', { level: 2 }).map((item) => item.textContent)).toEqual([
    'Tratamento em andamento',
    'Para testar',
    'Em dia',
  ]);
  expect(rows()).toEqual(['bar', 'Zoo', 'Minha piscina', 'Ábel']);
  expect(button(/^Zoo/).textContent).toContain('Testar de novo: ');
  expect(button(/^bar/).textContent).not.toContain('Testar de novo');
});

test("a pool's page goes back to Home, and so does the phone's back", async () => {
  addPool('Spa', small);
  const user = userEvent.setup();
  render(<App />);
  for (const back of [phoneBack, () => user.click(button('Voltar'))]) {
    await user.click(button(/^Spa/));
    expect(title()).toBe('Spa');
    await back();
    expect(title()).toBe('Pool Care');
    expect(steps()).toBe(0);
  }
});

test("leaving the readings and the plan returns to the pool's page", async () => {
  addPool('Spa', small);
  const user = userEvent.setup();
  render(<App />);
  await user.click(button(/^Spa/));
  await user.click(button('Testar a água'));
  await user.click(button('Fechar'));
  expect(title()).toBe('Spa');
  expect(steps()).toBe(1);
});

test('more than 6 pools can be searched by name, ignoring capitals and accents', async () => {
  for (const name of ['José', 'B', 'C', 'D', 'E']) addPool(name, small);
  const user = userEvent.setup();
  const first = render(<App />);
  expect(screen.queryByRole('searchbox')).toBeNull();
  first.unmount();

  addPool('F', small);
  render(<App />);
  const search = screen.getByRole('searchbox', { name: 'Buscar piscina' });
  await user.type(search, 'jose');
  expect(rows()).toEqual(['José']);
  await user.clear(search);
  await user.type(search, 'xyz');
  expect(rows()).toEqual([]);
  expect(screen.getByText('Nenhuma piscina encontrada.')).toBeTruthy();
});

test('History shows all pools, filters by one, and deletes from the right one', async () => {
  const spa = addPool('Spa', small)!;
  tested('same');
  choosePool(spa);
  tested('same');
  choosePool(FIRST_POOL);
  const user = userEvent.setup();
  render(<App />);
  await user.click(button('Histórico'));
  const names = () =>
    [...document.querySelectorAll('.history-pool')].map((item) => item.textContent);
  expect(names().sort()).toEqual(['Minha piscina', 'Spa']);

  await user.selectOptions(screen.getByRole('combobox', { name: 'Piscina' }), spa);
  expect(names()).toEqual(['Spa']);
  await user.click(button('Excluir'));
  expect(loadHistory(spa)).toEqual([]);
  expect(loadHistory(FIRST_POOL)).toHaveLength(1);
  await user.click(button('Desfazer'));
  expect(loadHistory(spa)).toHaveLength(1);
  expect(listPools()).toHaveLength(2);
});

test("a pool's history holds only its tests", async () => {
  addPool('Spa', small);
  tested('a');
  const user = userEvent.setup();
  render(<App />);
  await user.click(button(/^Spa/));
  await user.click(button(/^Histórico da piscina/));
  expect(screen.queryByRole('combobox')).toBeNull();
  expect(screen.getByText('Nenhum teste no histórico.')).toBeTruthy();
  await phoneBack();
  expect(title()).toBe('Spa');
  expect(within(screen.getByRole('main')).getByText('Teste a cada 7 dias')).toBeTruthy();
});
