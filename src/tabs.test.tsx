import { act, render, screen, within } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test } from 'vitest';
import { App } from './app.tsx';

const button = (name: string) => screen.getByRole('button', { name });
const title = () => screen.getByRole('heading', { level: 1 }).textContent;
const bar = () => screen.queryByRole('navigation', { name: 'Seções' });
const current = () =>
  within(bar()!)
    .getAllByRole('button')
    .filter((item) => item.getAttribute('aria-current') === 'page')
    .map((item) => item.textContent);
const headerButtons = () =>
  [...document.querySelectorAll('header button')].map((item) => item.getAttribute('aria-label'));
const phoneBack = () => act(() => window.history.back());
const steps = () => window.history.state?.steps ?? 0;

beforeEach(() => {
  localStorage.setItem('pool-care:pool:v1', JSON.stringify({ shape: 'litres', litres: 30000 }));
});

test('each tab opens its screen in one tap and is marked as current', async () => {
  const user = userEvent.setup();
  render(<App />);
  expect(
    within(bar()!)
      .getAllByRole('button')
      .map((item) => item.textContent),
  ).toEqual(['Início', 'Histórico', 'Produtos']);
  expect(current()).toEqual(['Início']);

  await user.click(button('Histórico'));
  expect(title()).toBe('Histórico');
  expect(current()).toEqual(['Histórico']);
  expect(headerButtons()).toEqual([]);

  await user.click(button('Produtos'));
  expect(title()).toBe('Seus produtos');
  expect(current()).toEqual(['Produtos']);
  expect(headerButtons()).toEqual([]);

  await user.click(button('Início'));
  expect(title()).toBe('Pool Care');
  expect(current()).toEqual(['Início']);
  expect(headerButtons()).toEqual(['Minha piscina, trocar de piscina', 'Configurações']);
  expect(steps()).toBe(0);
});

test("after switching between tabs, one press of the phone's back shows home", async () => {
  const user = userEvent.setup();
  render(<App />);
  for (const tab of ['Histórico', 'Produtos', 'Histórico', 'Produtos', 'Produtos']) {
    await user.click(button(tab));
    expect(steps()).toBe(1);
  }
  await phoneBack();
  expect(current()).toEqual(['Início']);
  // Nothing of the app is left to go back over.
  expect(steps()).toBe(0);
});

test('the tabs work with the keyboard', async () => {
  const user = userEvent.setup();
  render(<App />);
  button('Histórico').focus();
  await user.keyboard('{Enter}');
  expect(title()).toBe('Histórico');
  await user.tab();
  expect(document.activeElement).toBe(button('Produtos'));
  await user.keyboard(' ');
  expect(title()).toBe('Seus produtos');
  expect(document.activeElement).toBe(button('Produtos'));
});

test('adding a product returns to Products, with the tabs', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(button('Produtos'));
  await user.click(button('Adicionar produto'));
  expect(bar()).toBeNull();
  await user.click(button('Cloro'));
  await user.click(button('HTH'));
  await user.click(screen.getByRole('button', { name: /HTH Cloro Concentrado Tradicional/ }));
  await screen.findByRole('heading', { level: 1, name: 'Seus produtos' });
  expect(current()).toEqual(['Produtos']);
});

test.each(['Cloro de rotina', 'Testar a água', 'Água verde?', 'Configurações'])(
  'the screen opened by "%s" has no tabs',
  async (name) => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(button(name));
    expect(bar()).toBeNull();
  },
);

test('settings lists no history and no products', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(button('Configurações'));
  const main = within(screen.getByRole('main'));
  expect(main.queryByRole('button', { name: /Histórico|produtos/i })).toBeNull();
  expect(main.getAllByRole('heading', { level: 2 }).map((item) => item.textContent)).toEqual([
    'Idioma',
    'Tema',
    'Cópia de segurança',
    'Sobre',
  ]);
});

test('with no pool saved there are no tabs', () => {
  localStorage.clear();
  render(<App />);
  expect(bar()).toBeNull();
  expect(headerButtons()).toEqual(['Configurações']);
});
