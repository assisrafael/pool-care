import { render, screen, within } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { App } from './app.tsx';

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const save = (key: string, value: unknown) =>
  localStorage.setItem(`pool-care:${key}:v1`, JSON.stringify(value));
const card = () => document.querySelector('.last-test')?.textContent;

beforeEach(() => {
  save('pool', { shape: 'litres', litres: 30000 });
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 2, 5, 9) });
});

afterEach(() => vi.useRealTimers());

function open() {
  const user = userEvent.setup();
  render(<App />);
  return user;
}

/** From home to the plan, with the chlorine and pH given and the alkalinity skipped. */
async function runTest(user: ReturnType<typeof userEvent.setup>, chlorine: string, ph: string) {
  const type = async (name: RegExp, value: string) => {
    const field = screen.getByRole('textbox', { name });
    await user.clear(field);
    await user.type(field, value);
  };
  await user.click(button('Testar a água'));
  await type(/^Cloro livre/, chlorine);
  await user.click(button('Continuar'));
  await type(/^pH/, ph);
  await user.click(button('Continuar'));
  await user.click(button('Pular: não testei a alcalinidade'));
  await user.click(button('Ver o plano'));
}

const entry = (id: string, day: number, more: object = {}) => ({
  id,
  at: new Date(2026, 0, day, 9).getTime(),
  readings: { freeChlorine: 1, ph: 7.4 },
  added: [],
  ...more,
});
const addition = { id: 'a', product: 'P-LIQ' };

test('no test, no line', () => {
  open();
  expect(card()).toBeUndefined();
});

test('a test with everything in range: today and nothing to add, not a button', async () => {
  const user = open();
  await runTest(user, '2', '7,4');
  await user.click(button('Fechar'));

  expect(await screen.findByText('Nada a adicionar')).toBeTruthy();
  expect(card()).toContain('5 de mar. de 2026');
  expect(
    within(document.querySelector<HTMLElement>('.last-test')!).queryByRole('button'),
  ).toBeNull();
});

test('a test that needed correction: not shown during the treatment, and kept after it', async () => {
  const user = open();
  await runTest(user, '0,5', '7,0');
  await user.click(button('Fechar'));
  await screen.findByRole('button', { name: 'Continuar o tratamento' });
  expect(card()).toBeUndefined();

  await user.click(button('Continuar o tratamento'));
  await user.click(button('Encerrar tratamento'));
  await user.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: 'Encerrar tratamento' }),
  );

  expect(await screen.findByText('Precisou de correção')).toBeTruthy();
  expect(card()).toContain('5 de mar. de 2026');
});

test.each([
  ['with something added', { added: [addition] }, 'Precisou de correção'],
  ['with nothing added', {}, ''],
])('a test saved before the outcome was recorded, %s', (_, more, outcome) => {
  save('history', [entry('a', 2, more)]);
  open();
  expect(card()).toBe(`Último teste2 de jan. de 2026${outcome}`);
});

test('the latest by time shows; deleting it shows the one before, and then none', async () => {
  save('history', [
    entry('b', 3, { needsCorrection: false }),
    entry('a', 2, { added: [addition] }),
  ]);
  const user = open();
  expect(card()).toBe('Último teste3 de jan. de 2026Nada a adicionar');

  const remove = async () => {
    await user.click(button('Histórico'));
    await user.click(screen.getAllByRole('button', { name: 'Excluir' })[0]!);
    await user.click(button('Início'));
    await screen.findByRole('button', { name: 'Testar a água' });
  };
  await remove();
  expect(card()).toBe('Último teste2 de jan. de 2026Precisou de correção');
  await remove();
  expect(card()).toBeUndefined();
});
