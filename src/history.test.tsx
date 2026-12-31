import { render, screen, within } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test } from 'vitest';
import { App } from './app.tsx';

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const save = (key: string, value: unknown) =>
  localStorage.setItem(`pool-care:${key}:v1`, JSON.stringify(value));
const stored = () => JSON.parse(localStorage.getItem('pool-care:history:v1') ?? '[]');
const entries = () => [...document.querySelectorAll<HTMLElement>('.history li.card')];

beforeEach(() => save('pool', { shape: 'litres', litres: 30000 }));

type User = ReturnType<typeof userEvent.setup>;

/** From the first reading screen to the plan, with a low pH and a low chlorine. */
async function readings(user: User) {
  const type = async (name: RegExp, value: string) => {
    const field = screen.getByRole('textbox', { name });
    await user.clear(field);
    await user.type(field, value);
  };
  await type(/^Cloro livre/, '0,5');
  await user.click(button('Continuar'));
  await type(/^pH/, '7,0');
  await user.click(button('Continuar'));
  await user.click(button('Pular: não testei a alcalinidade'));
  await user.click(button('Ver o plano'));
}

async function runTest() {
  const user = userEvent.setup();
  const view = render(<App />);
  await user.click(button('Testar a água'));
  await readings(user);
  return { user, view };
}

async function openHistory(user: User) {
  await user.click(button('Histórico'));
}

async function reopen() {
  const user = userEvent.setup();
  render(<App />);
  await openHistory(user);
  return user;
}

test('an empty history says so', async () => {
  await reopen();
  expect(screen.getByText('Nenhum teste no histórico.')).toBeTruthy();
});

test('one entry with its readings and both additions, after reopening too', async () => {
  const { user, view } = await runTest();
  await user.click(button('Feito'));
  await user.click(button('Feito'));
  view.unmount();
  await reopen();

  expect(entries()).toHaveLength(1);
  const entry = entries()[0]!;
  expect(entry.textContent).toContain('Cloro livre0,5 ppm');
  expect(entry.textContent).toContain('pH7,0');
  expect(entry.textContent).toContain('Alcalinidade totalnão medido');
  expect(entry.textContent).toContain('Dureza cálcicanão medido');
  expect(within(entry).getAllByRole('listitem')).toHaveLength(2);
});

test('a changed amount and an undone step update the entry, and ending keeps it', async () => {
  const { user } = await runTest();
  await user.click(button('Feito'));
  await user.click(button('Alterar quantidade'));
  await user.clear(screen.getByRole('textbox'));
  await user.type(screen.getByRole('textbox'), '123');
  await user.click(button('Salvar'));
  await user.click(button('Feito'));
  await user.click(button('Desfazer'));
  expect(stored()[0].added).toHaveLength(1);
  expect(stored()[0].added[0].amount.amount).toBe(123);

  await user.click(button('Encerrar tratamento'));
  await user.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: 'Encerrar tratamento' }),
  );
  expect(stored()).toHaveLength(1);
});

test('returning to the plan updates the test, and a retest adds a second', async () => {
  const { user } = await runTest();
  await user.click(button('Feito'));
  await window.history.back();
  const cya = await screen.findByRole('textbox', { name: /^Ácido cianúrico/ });
  await user.type(cya, '30');
  await user.click(button('Ver o plano'));
  expect(stored()).toHaveLength(1);
  expect(stored()[0].readings.cya).toBe(30);
  // Marked before the change, so it did go in the water.
  expect(stored()[0].added).toHaveLength(1);

  await user.click(button('Testar de novo'));
  await readings(user);
  await user.click(button('Feito'));
  expect(stored().map((entry: { added: unknown[] }) => entry.added.length)).toEqual([1, 1]);
});

const entry = (id: string, at: number, product = 'P-LIQ') => ({
  id,
  at,
  readings: { freeChlorine: 1, ph: 7.4 },
  added: [{ id: `${id}-1`, product, amount: { amount: 1500, unit: 'mL' } }],
});

test('newest first; deleting removes only that entry and "Undo" brings it back', async () => {
  const three = [1, 2, 3].map((day) => entry(`${day}`, new Date(2026, 0, day, 9).getTime()));
  save('history', three);
  save('treatment', { any: 'thing' });
  const user = await reopen();
  const dates = () => entries().map((item) => item.querySelector('h2')!.textContent!.slice(0, 1));
  expect(dates()).toEqual(['3', '2', '1']);

  await user.click(within(entries()[1]!).getByRole('button', { name: 'Excluir' }));
  expect(dates()).toEqual(['3', '1']);
  expect(stored()).toEqual([three[0], three[2]]);
  expect(document.activeElement).toBe(button('Desfazer'));
  await user.click(button('Desfazer'));
  expect(dates()).toEqual(['3', '2', '1']);
  expect(stored()).toEqual(three);
  expect(localStorage.getItem('pool-care:treatment:v1')).toBe('{"any":"thing"}');
});

test('a damaged entry is ignored and names follow the language', async () => {
  save('history', [entry('a', 1), null, { id: 'b' }, entry('c', 2, 'nothing')]);
  const user = await reopen();
  expect(entries()).toHaveLength(1);
  expect(entries()[0]!.textContent).toContain('Cloro líquido');
  expect(entries()[0]!.textContent).toContain('1,50 L');

  await user.click(button('Início'));
  await user.click(await screen.findByRole('button', { name: 'Configurações' }));
  await user.click(button('English'));
  await user.click(button('Back'));
  await user.click(await screen.findByRole('button', { name: 'History' }));
  expect(entries()[0]!.textContent).toMatch(/Liquid chlorine.*1\.50 L/i);
});
