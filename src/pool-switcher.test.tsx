import { act, fireEvent, render, screen, within } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import { App } from './app.tsx';
import { dosePlan } from './dosing/plan.ts';
import { recordTest } from './history.storage.ts';
import { addPool, choosePool, listPools, loadPoolList } from './pool.storage.ts';
import { keepTreatment, loadTreatment, markDone } from './treatment.storage.ts';

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const field = (name: string) => screen.getByLabelText<HTMLInputElement>(name);
const drawer = () => screen.queryByRole('dialog', { name: 'Piscinas' });
const line = () => document.querySelector('.pool-line span')?.textContent;
const opener = (name: string) => button(`${name}, trocar de piscina`);
const phoneBack = () => act(() => window.history.back());
const atStart = () => (window.history.state?.steps ?? 0) === 0;

beforeEach(() => {
  localStorage.setItem('pool-care:pool:v1', JSON.stringify({ shape: 'litres', litres: 30000 }));
});

/** Adds "Spa", of 5000 litres, from the switcher. */
async function addSpa(user: ReturnType<typeof userEvent.setup>) {
  await user.click(opener('Minha piscina'));
  await user.click(button('Adicionar piscina'));
  await user.type(field('Nome'), 'Spa');
  await user.click(screen.getByRole('radio', { name: 'Sei o volume em litros' }));
  await user.type(field('Volume (litros)'), '5000');
  await user.click(button('Salvar'));
}

test('an added pool is chosen, has its own data and is there after reopening', async () => {
  recordTest('a', { volume: 30, readings: { freeChlorine: 2, ph: 7.4 } }, false);
  const user = userEvent.setup();
  const first = render(<App />);
  expect(screen.getByText('Último teste')).toBeTruthy();
  await addSpa(user);

  expect(drawer()).toBeNull();
  expect(atStart()).toBe(true);
  expect(line()).toBe('Volume: 5,0 m³');
  expect(screen.queryByText('Último teste')).toBeNull();
  await user.click(button('Histórico'));
  expect(screen.queryByRole('button', { name: 'Excluir' })).toBeNull();
  first.unmount();

  render(<App />);
  expect(opener('Spa')).toBeTruthy();
  await user.click(opener('Spa'));
  expect(button(/^Spa 5,0/).getAttribute('aria-current')).toBe('true');
  await user.click(button(/^Minha piscina 30,0/));
  expect(drawer()).toBeNull();
  expect(line()).toBe('Volume: 30,0 m³');
  expect(screen.getByText('Último teste')).toBeTruthy();
});

test('leaving the new pool without saving adds nothing, and a name is needed', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(opener('Minha piscina'));
  await user.click(button('Adicionar piscina'));
  await user.click(screen.getByRole('radio', { name: 'Sei o volume em litros' }));
  await user.type(field('Volume (litros)'), '5000');
  await user.click(button('Salvar'));
  expect(field('Nome').getAttribute('aria-invalid')).toBe('true');
  expect(document.activeElement).toBe(field('Nome'));

  await phoneBack();
  expect(drawer()).toBeTruthy();
  await phoneBack();
  expect(drawer()).toBeNull();
  expect(atStart()).toBe(true);
  expect(listPools()).toHaveLength(1);
});

test('editing another pool keeps the chosen one', async () => {
  const user = userEvent.setup();
  render(<App />);
  await addSpa(user);
  await user.click(opener('Spa'));
  await user.click(button('Editar Minha piscina'));
  await user.type(field('Nome (opcional)'), 'Casa');
  await user.clear(field('Volume (litros)'));
  await user.type(field('Volume (litros)'), '20000');
  await user.click(button('Salvar'));

  expect(within(drawer()!).getByRole('button', { name: /^Casa 20,0/ })).toBeTruthy();
  expect(listPools()[1]!.id).toBe(loadPoolList().current);
  await user.click(button('Fechar'));
  expect(line()).toBe('Volume: 5,0 m³');
});

test('each card has a button to choose the pool and, beside it, a pencil to edit it', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(opener('Minha piscina'));
  const choose = button(/^Minha piscina 30,0/);
  const pencil = button('Editar Minha piscina');
  expect(pencil.parentElement).toBe(choose.parentElement);
  expect(pencil.textContent).toBe('');

  choose.focus();
  await user.tab();
  expect(document.activeElement).toBe(pencil);
  await user.keyboard('{Enter}');
  expect(field('Nome (opcional)')).toBeTruthy();
});

test('the chosen pool can be renamed from the volume line', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(button(/^Volume:/));
  await user.type(field('Nome (opcional)'), 'Casa');
  await user.click(button('Salvar'));
  expect(opener('Casa')).toBeTruthy();
});

test('the drawer closes with Escape, the backdrop and back, and gives back the focus', async () => {
  const user = userEvent.setup();
  render(<App />);
  const closers = [
    () => act(() => void fireEvent(drawer()!, new Event('cancel', { cancelable: true }))),
    () => user.click(drawer()!),
    phoneBack,
  ];
  for (const close of closers) {
    await user.click(opener('Minha piscina'));
    expect(document.activeElement).toBe(button(/^Minha piscina 30,0/));
    await close();
    await vi.waitFor(() => expect(drawer()).toBeNull());
    await vi.waitFor(() => expect(document.activeElement).toBe(opener('Minha piscina')));
    expect(atStart()).toBe(true);
  }
});

test('on first use a name can be given', async () => {
  localStorage.clear();
  const user = userEvent.setup();
  render(<App />);
  await user.type(field('Nome (opcional)'), 'Casa');
  await user.click(screen.getByRole('radio', { name: 'Sei o volume em litros' }));
  await user.type(field('Volume (litros)'), '5000');
  await user.click(button('Salvar'));
  expect(opener('Casa')).toBeTruthy();
});

test('the treatment, routine chlorine and green water follow the chosen pool', async () => {
  const input = { volume: 30, readings: { freeChlorine: 0, ph: 8.2 } };
  const result = dosePlan(input);
  if (!result.ok) throw new Error('no plan');
  keepTreatment(input, result.plan);
  localStorage.setItem(
    'pool-care:products:v1',
    JSON.stringify({ chlorine: ['PROD-HTH-TRADICIONAL'] }),
  );
  const user = userEvent.setup();
  render(<App />);
  const shown = async (row: RegExp | string) => {
    await user.click(button(row));
    const text = screen.getByRole('main').textContent;
    await phoneBack();
    return text;
  };
  const bigRoutine = await shown('Cloro de rotina');

  await addSpa(user);
  expect(screen.queryByText('Tratamento em andamento')).toBeNull();
  expect(await shown('Cloro de rotina')).not.toBe(bigRoutine);
  await user.click(button('Água verde?'));
  await user.click(button('Calcular as doses'));
  expect(screen.getByRole('progressbar')).toBeTruthy();
});

const small = { shape: 'litres', litres: 5000 } as const;
const rows = () =>
  [...drawer()!.querySelectorAll('.drawer-pool strong')].map((row) => row.textContent);

/** A treatment for the chosen pool, with its first step done when `waiting`. */
function treat(waiting: boolean) {
  const input = { volume: 5, readings: { freeChlorine: 0, ph: 8.2 } };
  const result = dosePlan(input);
  if (!result.ok) throw new Error('no plan');
  const treatment = keepTreatment(input, result.plan);
  if (waiting) markDone(treatment);
}

test('pools with a treatment come first, and each row says how its water is', async () => {
  const zoo = addPool('Zoo', small)!;
  const bar = addPool('bar', small)!;
  const abel = addPool('Ábel', small)!;
  choosePool(zoo);
  treat(true);
  choosePool(bar);
  treat(false);
  choosePool(abel);
  recordTest('a', { volume: 5, readings: { freeChlorine: 2, ph: 7.4 } }, false);
  const user = userEvent.setup();
  render(<App />);
  await user.click(opener('Ábel'));

  expect(rows()).toEqual(['bar', 'Zoo', 'Ábel', 'Minha piscina']);
  const row = (name: RegExp) => within(drawer()!).getByRole('button', { name }).textContent;
  expect(row(/^Zoo/)).toContain('Tratamento em andamento');
  expect(row(/^Zoo/)).toContain('Testar de novo: ');
  expect(row(/^bar/)).toContain('Tratamento em andamento');
  expect(row(/^bar/)).not.toContain('Testar de novo');
  expect(row(/^Ábel/)).toContain('Último teste: ');
  expect(row(/^Ábel/)).not.toContain('Tratamento');
  expect(row(/^Minha piscina/)).not.toContain('Último teste');
  // Reading the other pools does not change the chosen one.
  expect(loadPoolList().current).toBe(abel);
  expect(loadTreatment()).toBeUndefined();
});

test('more than 6 pools can be searched by name, ignoring capitals and accents', async () => {
  for (const name of ['José', 'B', 'C', 'D', 'E']) addPool(name, small);
  const user = userEvent.setup();
  render(<App />);
  await user.click(opener('Minha piscina'));
  expect(screen.queryByRole('searchbox')).toBeNull();
  await user.click(button('Fechar'));
  await vi.waitFor(() => expect(drawer()).toBeNull());

  addPool('F', small);
  await user.click(opener('Minha piscina'));
  const search = screen.getByRole('searchbox', { name: 'Buscar piscina' });
  await user.type(search, 'jose');
  expect(rows()).toEqual(['José']);
  await user.clear(search);
  await user.type(search, 'xyz');
  expect(rows()).toEqual([]);
  expect(within(drawer()!).getByRole('status').textContent).toBe('Nenhuma piscina encontrada.');
  expect(button('Adicionar piscina')).toBeTruthy();
});
