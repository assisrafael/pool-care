import { render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test } from 'vitest';
import { App } from './app.tsx';
import { backupText, readBackup, restoreBackup } from './backup.storage.ts';
import { latestTest, loadHistory } from './history.storage.ts';

const button = (name: string) => screen.getByRole('button', { name });
const added = () => screen.queryByRole('button', { name: 'Já adicionei' });
const put = (name: string, value: unknown) =>
  localStorage.setItem(`pool-care:${name}:v1`, JSON.stringify(value));
const entries = () => [...document.querySelectorAll<HTMLElement>('.history li.card')];

beforeEach(() => {
  put('pool', { shape: 'litres', litres: 30000 });
  put('products', { chlorine: ['PROD-GENCO-LE'] });
});

async function openRoutine() {
  const user = userEvent.setup();
  const view = render(<App />);
  await user.click(button('Cloro de rotina'));
  return { user, view };
}

/** A test that needs nothing. */
async function goodTest() {
  const user = userEvent.setup();
  render(<App />);
  await user.click(button('Testar a água'));
  const type = async (name: RegExp, value: string) => {
    const field = screen.getByRole('textbox', { name });
    await user.clear(field);
    await user.type(field, value);
  };
  await type(/^Cloro livre/, '2');
  await user.click(button('Continuar'));
  await type(/^pH/, '7,4');
  await user.click(button('Continuar'));
  await type(/^Alcalinidade/, '100');
  await user.click(button('Continuar'));
  await user.click(button('Ver o plano'));
  return user;
}

test('after a test that needs nothing, one entry has the readings and the dose', async () => {
  const user = await goodTest();
  const field = screen.getByRole<HTMLInputElement>('textbox', { name: 'Quantidade colocada (g)' });
  expect(field.value).toBe('90');
  await user.clear(field);
  await user.type(field, '100');
  await user.click(button('Já adicionei'));
  expect(screen.getByText(/Dose salva no histórico: 100 g\./)).toBeTruthy();
  expect(added()).toBeNull();

  // The plan drawn again still knows.
  await user.click(button('Cuidados'));
  await user.click(button('Voltar'));
  expect(added()).toBeNull();

  expect(loadHistory()).toHaveLength(1);
  expect(latestTest()!.readings.ph).toBe(7.4);
  expect(latestTest()!.added.map(({ amount }) => amount)).toEqual([{ amount: 100, unit: 'g' }]);
});

test('from home, the dose is an entry of its own and not a test', async () => {
  const { user } = await openRoutine();
  await user.dblClick(button('Já adicionei'));
  expect(screen.getByText(/Dose salva no histórico: 90 g\./)).toBeTruthy();
  await user.click(button('Cuidados'));
  await user.click(button('Voltar'));
  expect(added()).toBeNull();

  expect(loadHistory()).toHaveLength(1);
  expect(latestTest()).toBeUndefined();

  await user.click(button('Voltar'));
  expect(screen.getByText('Teste pendente: nunca testada')).toBeTruthy();
  await user.click(button('Histórico'));
  expect(entries()[0]!.textContent).toContain('Dose de rotina, sem teste');
  expect(entries()[0]!.textContent).toContain('90 g');
  expect(entries()[0]!.textContent).not.toContain('não medido');
  await user.click(button('Excluir'));
  expect(screen.getByText(/^Dose de .* excluída\.$/)).toBeTruthy();
  expect(loadHistory()).toHaveLength(0);
  await user.click(button('Desfazer'));
  expect(loadHistory()).toHaveLength(1);
});

test('tablets are recorded as a whole number, and a backup restores them', async () => {
  put('products', { chlorine: ['P-TRI'] });
  const { user } = await openRoutine();
  const field = screen.getByRole<HTMLInputElement>('textbox', { name: 'Número de pastilhas' });
  expect(field.value).toBe('1');
  await user.clear(field);
  await user.type(field, '1,5');
  await user.click(button('Já adicionei'));
  expect(loadHistory()).toHaveLength(0);
  await user.clear(field);
  await user.type(field, '2');
  await user.click(button('Já adicionei'));
  expect(screen.getByText(/2 pastilhas\./)).toBeTruthy();

  const before = loadHistory();
  const backup = readBackup(backupText());
  if (typeof backup === 'string') throw new Error(backup);
  localStorage.clear();
  expect(restoreBackup(backup)).toBe(true);
  expect(loadHistory()).toEqual(before);
});

test('no button when no dose is published', async () => {
  put('products', { chlorine: ['P-LIQ'] });
  await openRoutine();
  expect(screen.getByText(/não tem dose de rotina/)).toBeTruthy();
  expect(added()).toBeNull();
});

test('a backup made before doses could be recorded still restores', () => {
  const test4 = { id: 'a', at: 1, readings: { ph: 7.4 }, added: [] };
  const data = { current: 'main', pools: [{ id: 'main', history: [test4] }] };
  const text = JSON.stringify({ app: 'pool-care', version: 4, data });
  const backup = readBackup(text);
  if (typeof backup === 'string') throw new Error(backup);
  expect(restoreBackup(backup)).toBe(true);
});
