import { render, screen, within } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { App } from './app.tsx';

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const save = (key: string, value: unknown) =>
  localStorage.setItem(`pool-care:${key}:v1`, JSON.stringify(value));
/** What the row to the pool's history says of the latest test. */
const line = () => {
  const row = button('Histórico da piscina');
  return document.getElementById(row.getAttribute('aria-describedby')!)!.textContent;
};
const none = 'Nenhum teste no histórico.';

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

test('with no test, the history row says so', () => {
  open();
  expect(line()).toBe(none);
});

test('a test with everything in range: its date and nothing to add', async () => {
  const user = open();
  await runTest(user, '2', '7,4');
  await user.click(button('Fechar'));

  await screen.findByRole('button', { name: 'Testar a água' });
  expect(line()).toBe('Último teste: 5 de mar. de 2026 · Nada a adicionar');
});

test('a test that needed correction says so after its treatment', async () => {
  const user = open();
  await runTest(user, '0,5', '7,0');
  await user.click(button('Fechar'));
  await screen.findByRole('button', { name: 'Continuar o tratamento' });

  await user.click(button('Continuar o tratamento'));
  await user.click(button('Encerrar tratamento'));
  await user.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: 'Encerrar tratamento' }),
  );

  await screen.findByRole('button', { name: 'Testar a água' });
  expect(line()).toBe('Último teste: 5 de mar. de 2026 · Precisou de correção');
});

test.each([
  ['with something added', { added: [addition] }, ' · Precisou de correção'],
  ['with nothing added', {}, ''],
])('a test saved before the outcome was recorded, %s', (_, more, outcome) => {
  save('history', [entry('a', 2, more)]);
  open();
  expect(line()).toBe(`Último teste: 2 de jan. de 2026${outcome}`);
});

test('the latest by time shows; deleting it shows the one before, and then none', async () => {
  save('history', [
    entry('b', 3, { needsCorrection: false }),
    entry('a', 2, { added: [addition] }),
  ]);
  const user = open();
  expect(line()).toBe('Último teste: 3 de jan. de 2026 · Nada a adicionar');

  const remove = async () => {
    await user.click(button('Histórico'));
    await user.click(screen.getAllByRole('button', { name: 'Excluir' })[0]!);
    await user.click(button('Início'));
    await screen.findByRole('button', { name: 'Testar a água' });
  };
  await remove();
  expect(line()).toBe('Último teste: 2 de jan. de 2026 · Precisou de correção');
  await remove();
  expect(line()).toBe(none);
});
