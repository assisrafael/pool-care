import { readFileSync } from 'node:fs';
import { act, render, screen, within } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { App } from './app.tsx';

const html = readFileSync('index.html', 'utf8');
const firstPaintScript = /<script>([\s\S]*?)<\/script>/.exec(html)![1]!;

const light = { theme: 'light', bar: '#075e73' };
const dark = { theme: 'dark', bar: '#0b3f4e' };

const meta = (name: string) =>
  document.querySelector(`meta[name="${name}"]`)!.getAttribute('content');
const shown = () => ({ theme: document.documentElement.dataset.theme, bar: meta('theme-color') });
const button = (name: string) => screen.getByRole('button', { name });
const pressed = (group: string) =>
  within(screen.getByRole('group', { name: group })).getByRole('button', { pressed: true })
    .textContent;

/** A phone whose dark setting the test can change while the app is open. */
function phone(startsDark: boolean) {
  const query = Object.assign(new EventTarget(), { matches: startsDark });
  vi.stubGlobal('matchMedia', (asked: string) => {
    // Home also asks whether this is the installed app; here it is not.
    if (asked === '(display-mode: standalone)') return { matches: false };
    expect(asked).toBe('(prefers-color-scheme: dark)');
    return query;
  });
  return (isDark: boolean) =>
    act(() => {
      query.matches = isDark;
      query.dispatchEvent(new Event('change'));
    });
}

beforeEach(() => {
  localStorage.setItem('pool-care:pool:v1', JSON.stringify({ shape: 'litres', litres: 30000 }));
  document.head.innerHTML =
    '<meta name="theme-color" content="#075e73" /><meta name="color-scheme" content="light" />';
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.head.innerHTML = '';
});

test('Auto is the default and follows the phone while the app is open', async () => {
  const setPhone = phone(true);
  render(<App />);
  expect(shown()).toEqual(dark);
  await userEvent.click(button('Configurações'));
  expect(pressed('Tema')).toBe('Auto');
  await setPhone(false);
  expect(shown()).toEqual(light);
  await setPhone(true);
  expect(shown()).toEqual(dark);
});

test.each([
  { name: 'Escuro', phoneDark: false, expected: dark },
  { name: 'Claro', phoneDark: true, expected: light },
])('$name stays whatever the phone says, also after reopening', async (choice) => {
  const setPhone = phone(choice.phoneDark);
  const user = userEvent.setup();
  const first = render(<App />);
  await user.click(button('Configurações'));
  await user.click(button(choice.name));
  expect(shown()).toEqual(choice.expected);
  await setPhone(!choice.phoneDark);
  await setPhone(choice.phoneDark);
  expect(shown()).toEqual(choice.expected);
  first.unmount();

  render(<App />);
  expect(shown()).toEqual(choice.expected);
  await user.click(button('Configurações'));
  expect(pressed('Tema')).toBe(choice.name);
});

test('going back to Auto follows the phone again, and the names are in English too', async () => {
  const setPhone = phone(false);
  const user = userEvent.setup();
  render(<App />);
  await user.click(button('Configurações'));
  await user.click(button('English'));
  await user.click(button('Dark'));
  await user.click(button('Light'));
  await user.click(button('Auto'));
  expect(pressed('Theme')).toBe('Auto');
  await setPhone(true);
  expect(shown()).toEqual(dark);
});

test.each([
  { saved: null, phoneDark: false, expected: light },
  { saved: null, phoneDark: true, expected: dark },
  { saved: '"auto"', phoneDark: true, expected: dark },
  { saved: '"light"', phoneDark: true, expected: light },
  { saved: '"dark"', phoneDark: false, expected: dark },
  { saved: 'not json', phoneDark: true, expected: dark },
])('before the first paint, saved $saved with phone dark $phoneDark', (start) => {
  phone(start.phoneDark);
  if (start.saved !== null) localStorage.setItem('pool-care:theme:v1', start.saved);
  new Function(firstPaintScript)();
  expect(shown()).toEqual(start.expected);
  expect(meta('color-scheme')).toBe(start.expected.theme);
});

test('before the first paint, blocked storage follows the phone', () => {
  phone(true);
  vi.spyOn(localStorage, 'getItem').mockImplementation(() => {
    throw new Error('blocked');
  });
  new Function(firstPaintScript)();
  expect(shown()).toEqual(dark);
});

test('the status bar colours are the header colours', () => {
  const css = readFileSync('src/app.css', 'utf8');
  const headers = [...css.matchAll(/--header: (#\w+);/g)].map((match) => match[1]);
  expect(headers).toEqual([light.bar, dark.bar]);
});
