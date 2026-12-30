import { act, render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test } from 'vitest';
import { App } from './app.tsx';

const button = (name: string) => screen.getByRole('button', { name });
const title = () => screen.getByRole('heading', { level: 1 }).textContent;
const amount = () => document.querySelector('.routine .amount')?.textContent;

function savePool(litres: number) {
  localStorage.setItem('pool-care:pool:v1', JSON.stringify({ shape: 'litres', litres }));
}

function saveChlorine(id: string) {
  localStorage.setItem('pool-care:products:v1', JSON.stringify({ chlorine: [id] }));
}

beforeEach(() => {
  savePool(30000);
  saveChlorine('PROD-GENCO-LE');
});

async function openRoutine() {
  const app = render(<App />);
  await userEvent.setup().click(button('Cloro de rotina'));
  return app;
}

test('home opens the dose, for water already in range', async () => {
  await openRoutine();
  expect(title()).toBe('Cloro de rotina');
  expect(screen.getByText(/água que já está na faixa certa. Teste a água/)).toBeTruthy();
  expect(amount()).toBe('90 g');
});

test.each([
  ['the pool volume', () => savePool(50000), '150 g'],
  ['the chlorine in use', () => saveChlorine('PROD-HTH-TRADICIONAL'), '120 g'],
])('the dose follows %s', async (_, change, expected) => {
  const first = await openRoutine();
  first.unmount();
  change();
  await openRoutine();
  expect(amount()).toBe(expected);
});

test("the header arrow and the phone's back return home", async () => {
  await openRoutine();
  const user = userEvent.setup();
  await user.click(button('Voltar'));
  expect(button('Editar')).toBeTruthy();
  await user.click(button('Cloro de rotina'));
  await act(() => window.history.back());
  expect(button('Editar')).toBeTruthy();
});

test('the safety screen goes back to the dose', async () => {
  await openRoutine();
  const user = userEvent.setup();
  await user.click(button('Cuidados'));
  await user.click(button('Voltar'));
  expect(title()).toBe('Cloro de rotina');
});
