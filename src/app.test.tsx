import { render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { App } from './app.tsx';

const portuguese = 'Calculadora de produtos para a água da piscina.';
const english = 'Calculator of products for your pool water.';
const button = (name: string) => screen.getByRole('button', { name });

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
  expect(button('Português').getAttribute('aria-pressed')).toBe('true');
});

test('the chosen language is still there after reopening', async () => {
  const user = userEvent.setup();
  const first = render(<App />);
  await user.click(button('English'));
  expect(screen.getByText(english)).toBeTruthy();
  expect(document.documentElement.lang).toBe('en');
  first.unmount();

  render(<App />);
  expect(screen.getByText(english)).toBeTruthy();
  await user.click(button('Português'));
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
  await user.click(button('English'));
  await user.type(screen.getByLabelText('Length (m)'), '6');
  await user.type(screen.getByLabelText('Width (m)'), '3');
  await user.type(screen.getByLabelText('Water depth at the shallow end (m)'), '1');
  await user.type(screen.getByLabelText('Water depth at the deep end (m)'), '2');
  await user.click(button('Save'));
  expect(screen.getByText(english)).toBeTruthy();
});
