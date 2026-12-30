import { fireEvent, render, screen, within } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { App } from './app.tsx';

// Text of the home screen, which tells the language.
const portuguese = 'Minha piscina';
const english = 'My pool';
const button = (name: string) => screen.getByRole('button', { name });
const title = () => screen.getByRole('heading', { level: 1 }).textContent;
const field = (name: string) => screen.getByLabelText<HTMLInputElement>(name);

// With a pool saved the app opens on the home screen.
beforeEach(() => {
  localStorage.setItem('pool-care:pool:v1', JSON.stringify({ shape: 'litres', litres: 30000 }));
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('the first page shows the app name', () => {
  render(<App />);
  expect(screen.getByRole('heading', { level: 1, name: 'Pool Care' })).toBeTruthy();
});

test('first opening is in Portuguese, even on a phone set to English', () => {
  vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-US');
  render(<App />);
  expect(screen.getByText(portuguese)).toBeTruthy();
  expect(document.documentElement.lang).toBe('pt-BR');
  fireEvent.click(button('Configurações'));
  expect(button('Português').getAttribute('aria-pressed')).toBe('true');
});

test('the chosen language is still there after reopening', async () => {
  const user = userEvent.setup();
  const first = render(<App />);
  await user.click(button('Configurações'));
  await user.click(button('English'));
  expect(title()).toBe('Settings');
  await user.click(button('Back'));
  expect(screen.getByText(english)).toBeTruthy();
  expect(document.documentElement.lang).toBe('en');
  first.unmount();

  render(<App />);
  expect(screen.getByText(english)).toBeTruthy();
  await user.click(button('Settings'));
  await user.click(button('Português'));
  await user.click(button('Voltar'));
  expect(screen.getByText(portuguese)).toBeTruthy();
});

test.each(['not json', '"fr"', '{}'])('saved data %s is ignored', (saved) => {
  localStorage.setItem('pool-care:language:v1', saved);
  render(<App />);
  expect(screen.getByText(portuguese)).toBeTruthy();
});

test('the app works when the device refuses to store data', async () => {
  const refuse = () => {
    throw new DOMException('denied', 'SecurityError');
  };
  vi.stubGlobal('localStorage', { getItem: refuse, setItem: refuse, clear: () => {} });
  const user = userEvent.setup();
  render(<App />);
  await user.click(button('Configurações'));
  await user.click(button('English'));
  await user.click(button('Back'));
  await user.type(screen.getByLabelText('Length (m)'), '6');
  await user.type(screen.getByLabelText('Width (m)'), '3');
  await user.type(screen.getByLabelText('Water depth at the shallow end (m)'), '1');
  await user.type(screen.getByLabelText('Water depth at the deep end (m)'), '2');
  await user.click(button('Save'));
  expect(screen.getByText(english)).toBeTruthy();
});

test('only home has a gear, and no header has language buttons', async () => {
  const user = userEvent.setup();
  render(<App />);
  const headerButtons = () =>
    [...document.querySelectorAll('header button')].map((item) => item.getAttribute('aria-label'));
  expect(headerButtons()).toEqual(['Configurações']);
  await user.click(button('Calcular doses'));
  expect(headerButtons()).toEqual(['Voltar', 'Fechar']);
  await user.click(button('Fechar'));
  await user.click(button('Configurações'));
  expect(title()).toBe('Configurações');
  expect(headerButtons()).toEqual(['Voltar']);
});

test('settings shows the pool and what the doses are', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(button('Configurações'));
  expect(button('Minha piscina Volume: 30,0 m³ (30.000 litros)')).toBeTruthy();
  expect(screen.getByText(/^As doses são estimativas/)).toBeTruthy();
});

test('home has only the pool, "edit" and the dose calculation', () => {
  render(<App />);
  const main = within(screen.getByRole('main'));
  expect(main.getAllByRole('button').map((item) => item.textContent)).toEqual([
    'Editar',
    'Calcular doses',
  ]);
  expect(screen.getByRole('main').textContent).toBe(
    'Minha piscina30,0 m³30.000 litrosEditarCalcular doses',
  );
});

test('"edit" opens the pool form, with its title once, and goes back home', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(button('Editar'));
  expect(title()).toBe('Sua piscina');
  expect(screen.queryByRole('heading', { level: 2, name: 'Sua piscina' })).toBeNull();
  await user.click(button('Voltar'));
  expect(title()).toBe('Pool Care');
  expect(button('Editar')).toBeTruthy();
});

test.each([/^Minha piscina/, /^Meus produtos/])(
  '%s from settings goes back to settings, then home',
  async (card) => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(button('Configurações'));
    await user.click(screen.getByRole('button', { name: card }));
    await user.click(button('Voltar'));
    expect(title()).toBe('Configurações');
    await user.click(button('Voltar'));
    expect(button('Editar')).toBeTruthy();
  },
);

test('saving the pool opened from settings returns there', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(button('Configurações'));
  await user.click(screen.getByRole('button', { name: /^Minha piscina/ }));
  await user.clear(field('Volume (litros)'));
  await user.type(field('Volume (litros)'), '20000');
  await user.click(button('Salvar'));
  expect(title()).toBe('Configurações');
  expect(screen.getByRole('button', { name: /20\.000 litros/ })).toBeTruthy();
});

test('with no pool, settings has no volume and what was typed is kept', async () => {
  localStorage.clear();
  const user = userEvent.setup();
  render(<App />);
  expect(title()).toBe('Pool Care');
  await user.click(screen.getByRole('radio', { name: 'Redonda' }));
  await user.type(field('Diâmetro (m)'), '4,5');
  await user.click(button('Configurações'));
  expect(button('Minha piscina Ainda não cadastrada.')).toBeTruthy();
  await user.click(button('Voltar'));
  expect(field('Diâmetro (m)').value).toBe('4,5');
});

test('header buttons work by keyboard', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.tab();
  expect(document.activeElement).toBe(button('Configurações'));
  await user.keyboard('{Enter}');
  await user.tab();
  expect(document.activeElement).toBe(button('Voltar'));
  await user.keyboard(' ');
  expect(title()).toBe('Pool Care');
});
