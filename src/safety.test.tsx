import { render, screen, within } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import { App } from './app.tsx';
import { readingsMessages } from './readings.messages.ts';

const button = (name: string) => screen.getByRole('button', { name });
const title = () => screen.getByRole('heading', { level: 1 }).textContent;
const items = () =>
  within(screen.getByRole('region', { name: /^(Cuidados|Safety)$/ }))
    .getAllByRole('listitem')
    .map((item) => item.textContent);
const all = (language: 'pt-BR' | 'en') => Object.values(readingsMessages[language].warnings);
const headerButtons = () =>
  [...document.querySelectorAll('header button')].map((item) => item.getAttribute('aria-label'));

beforeEach(() => {
  localStorage.setItem('pool-care:pool:v1', JSON.stringify({ shape: 'litres', litres: 30000 }));
});

type User = ReturnType<typeof userEvent.setup>;

/** Goes back and waits for the history to arrive. */
async function back(user: User, to: string, name = 'Voltar') {
  await user.click(button(name));
  await vi.waitFor(() => expect(title()).toBe(to));
}

/** From home to the plan, with the starting dial values unless a free chlorine is typed. */
async function toPlan(user: User, freeChlorine?: string) {
  await user.click(button('Testar a água'));
  if (freeChlorine) {
    const input = screen.getByRole('textbox', { name: /^Cloro livre/ });
    await user.clear(input);
    await user.type(input, freeChlorine);
  }
  for (let screens = 0; screens < 3; screens++) await user.click(button('Continuar'));
  await user.click(button('Ver o plano'));
}

const planText = () => screen.getByRole('region', { name: 'O que fazer' }).textContent;

test('the plan opens the warnings and comes back with the plan and readings kept', async () => {
  const user = userEvent.setup();
  render(<App />);
  await toPlan(user, '0');
  const before = planText();
  await user.click(button('Cuidados'));
  expect(title()).toBe('Cuidados');
  expect(items()).toHaveLength(9);
  expect(items()).toEqual(all('pt-BR'));
  expect(headerButtons()).toEqual(['Voltar']);
  expect(screen.queryByRole('progressbar')).toBeNull();
  expect(document.activeElement).toBe(screen.getByRole('region', { name: 'Cuidados' }));

  await back(user, 'O que fazer');
  expect(planText()).toBe(before);
  expect(document.activeElement).toBe(screen.getByRole('region', { name: 'O que fazer' }));
  expect(headerButtons()).toEqual(['Voltar', 'Fechar']);

  await user.click(button('Voltar'));
  await vi.waitFor(() => expect(screen.getByRole('progressbar')).toBeTruthy());
  for (let screens = 0; screens < 3; screens++) {
    await user.click(button('Voltar'));
    await vi.waitFor(() => expect(screen.getByRole('progressbar')).toBeTruthy());
  }
  expect(screen.getByRole<HTMLInputElement>('textbox', { name: /^Cloro livre/ }).value).toBe('0');
});

test("the phone's back returns from the warnings to the plan", async () => {
  const user = userEvent.setup();
  render(<App />);
  await toPlan(user);
  await user.click(button('Cuidados'));
  window.history.back();
  await vi.waitFor(() => expect(title()).toBe('O que fazer'));
});

test('a plan with nothing to add still has the safety control', async () => {
  const user = userEvent.setup();
  render(<App />);
  await toPlan(user);
  expect(screen.getByText('Não é preciso adicionar nada.')).toBeTruthy();
  expect(button('Cuidados')).toBeTruthy();
});

test('the guide opens the warnings and back returns to it', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(button('Água verde?'));
  await user.click(button('Cuidados'));
  expect(title()).toBe('Cuidados');
  expect(items()).toEqual(all('pt-BR'));
  await back(user, 'Água verde');
});

test('settings opens the warnings in the chosen language and back returns to it', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(button('Configurações'));
  await user.click(button('English'));
  await user.click(button('Safety'));
  expect(title()).toBe('Safety');
  expect(items()).toEqual(all('en'));
  await back(user, 'Settings', 'Back');
});
