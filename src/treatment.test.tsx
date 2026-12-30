import { act, render, screen, within } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test } from 'vitest';
import { App } from './app.tsx';

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const card = () => screen.queryByRole('button', { name: /^Tratamento em andamento/ });
const plan = () => screen.queryByRole('region', { name: 'O que fazer' });
const dialog = () => screen.queryByRole('dialog');
const saved = () => localStorage.getItem('pool-care:treatment:v1');
const phoneBack = () => act(() => window.history.back());
const save = (key: string, value: unknown) =>
  localStorage.setItem(`pool-care:${key}:v1`, JSON.stringify(value));

beforeEach(() => save('pool', { shape: 'litres', litres: 30000 }));

type User = ReturnType<typeof userEvent.setup>;

/** From the first reading screen to the plan, with a free chlorine that needs adding or not. */
async function readings(user: User, chlorine = '0,5') {
  const value = screen.getByRole<HTMLInputElement>('textbox', { name: /^Cloro livre/ });
  await user.clear(value);
  await user.type(value, chlorine);
  for (let i = 0; i < 3; i++) await user.click(button('Continuar'));
  await user.click(button('Ver o plano'));
}

/** Opens the app, works out a plan and goes home with "Concluído". */
async function treat(chlorine?: string) {
  const user = userEvent.setup();
  const view = render(<App />);
  await user.click(button('Testar a água'));
  await readings(user, chlorine);
  const text = plan()!.textContent;
  await user.click(button('Concluído'));
  return { user, view, text };
}

test.each(['Concluído', 'Fechar'])(
  '"%s" keeps the plan, shown again after reopening',
  async (name) => {
    const user = userEvent.setup();
    const first = render(<App />);
    expect(card()).toBeNull();
    await user.click(button('Testar a água'));
    await readings(user);
    const text = plan()!.textContent;
    await user.click(button(name));
    first.unmount();

    render(<App />);
    expect(card()!.textContent).toMatch(/^Tratamento em andamentoColocar cloro · \d+ g$/);
    await user.click(card()!);
    expect(plan()!.textContent).toBe(text);
    await phoneBack();
    expect(card()).toBeTruthy();
    expect(window.history.state?.steps ?? 0).toBe(0);
  },
);

test('a kept plan does not follow a pool or product edited later', async () => {
  const { user, view, text } = await treat();
  view.unmount();
  save('pool', { shape: 'litres', litres: 90000 });
  save('products', { chlorine: ['P-LIQ'] });
  render(<App />);
  await user.click(card()!);
  expect(plan()!.textContent).toBe(text);
});

test('the product switched on a kept plan is kept', async () => {
  save('products', { chlorine: ['P-CAH', 'P-LIQ'] });
  const { user, view } = await treat();
  await user.click(card()!);
  const liquid = () => screen.getByRole<HTMLInputElement>('radio', { name: /Cloro líquido/ });
  await user.click(liquid());
  expect(liquid().checked).toBe(true);
  const text = plan()!.textContent;
  view.unmount();

  render(<App />);
  expect(card()!.textContent).toMatch(/mL$/);
  await user.click(card()!);
  expect(plan()!.textContent).toBe(text);
  expect(liquid().checked).toBe(true);
});

test('readings left before the plan are discarded', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(button('Testar a água'));
  await user.click(button('Continuar'));
  await user.click(button('Fechar'));
  expect(card()).toBeNull();
  expect(saved()).toBeNull();
});

test('a plan with nothing to do is not kept', async () => {
  await treat('2');
  expect(card()).toBeNull();
  expect(saved()).toBeNull();
});

test('going back to change a reading replaces the plan without asking', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(button('Testar a água'));
  await readings(user);
  const before = saved();
  for (let i = 0; i < 4; i++) await phoneBack();
  await readings(user, '0');
  expect(dialog()).toBeNull();
  expect(saved()).not.toBe(before);
});

test('ending asks first, then removes the card', async () => {
  const { user } = await treat();
  await user.click(card()!);
  await user.click(button('Encerrar tratamento'));
  await user.click(within(dialog()!).getByRole('button', { name: 'Manter tratamento' }));
  expect(dialog()).toBeNull();
  expect(saved()).not.toBeNull();

  await user.click(button('Encerrar tratamento'));
  await user.click(within(dialog()!).getByRole('button', { name: 'Encerrar tratamento' }));
  await act(async () => {});
  expect(button('Editar')).toBeTruthy();
  expect(card()).toBeNull();
  expect(saved()).toBeNull();
});

test.each([
  ['home', []],
  ['the guide', ['Água verde?']],
])('a new test from %s asks first and keeps the old plan until a new one', async (_, path) => {
  const { user } = await treat();
  const before = saved();
  for (const name of path) await user.click(button(name));
  const start = () => button(path.length ? /^Calcular/ : 'Testar a água');

  await user.click(start());
  await user.click(within(dialog()!).getByRole('button', { name: 'Manter tratamento' }));
  expect(dialog()).toBeNull();
  expect(screen.queryByRole('progressbar')).toBeNull();
  expect(saved()).toBe(before);

  await user.click(start());
  await user.click(within(dialog()!).getByRole('button', { name: 'Fazer novo teste' }));
  expect(screen.getByRole('progressbar')).toBeTruthy();
  expect(saved()).toBe(before);
  await readings(user, '0');
  expect(saved()).not.toBe(before);
});

const input = { volume: 30, readings: { freeChlorine: 0, ph: 7.4 } };
const step = { kind: 'chlorine', waitHours: 2, retest: [], warnings: [], notes: [] };
const good = { input, plan: { steps: [step], advice: [], swimming: false } };

test('a well formed saved treatment is shown', () => {
  save('treatment', good);
  render(<App />);
  expect(card()).toBeTruthy();
});

test.each([
  'not json',
  'null',
  '{}',
  JSON.stringify({ ...good, input: { ...input, readings: {} } }),
  JSON.stringify({ ...good, input: { ...input, ticked: { chlorine: 'P-LIQ' } } }),
  JSON.stringify({ ...good, plan: { ...good.plan, steps: [] } }),
  JSON.stringify({ ...good, plan: { ...good.plan, steps: [{ ...step, kind: 'x' }] } }),
  JSON.stringify({ ...good, plan: { ...good.plan, steps: [{ ...step, catalogueId: 'x' }] } }),
  JSON.stringify({ ...good, plan: { ...good.plan, advice: ['toString'] } }),
])('a damaged saved treatment %s is ignored', (text) => {
  localStorage.setItem('pool-care:treatment:v1', text);
  render(<App />);
  expect(card()).toBeNull();
  expect(button('Testar a água')).toBeTruthy();
});
