import { cleanup, render, screen, waitFor } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { App } from './app.tsx';
import { backupText, readBackup, restoreBackup } from './backup.storage.ts';
import { dosePlan, type PlanInput } from './dosing/plan.ts';
import { recordTest } from './history.storage.ts';
import { keepTreatment, markDone } from './treatment.storage.ts';

const reload = vi.fn();

beforeEach(() => {
  vi.spyOn(window.location, 'reload').mockImplementation(reload);
});

afterEach(() => {
  reload.mockReset();
  vi.restoreAllMocks();
});

const put = (name: string, value: unknown) =>
  localStorage.setItem(`pool-care:${name}:v1`, JSON.stringify(value));

const saved = () =>
  Object.fromEntries(
    Object.keys({ ...localStorage })
      .sort()
      .map((key) => [key, JSON.parse(localStorage.getItem(key)!) as unknown]),
  );

/** A value of every kind the file holds. */
function fill() {
  put('pool', { shape: 'litres', litres: 30000 });
  put('products', { phDown: ['PROD-HTH-REDUTOR', 'P-PHDX'] });
  put('guide-picks', { algaecide: 'anything' });
  put('language', 'en');
  put('theme', 'dark');
  const input: PlanInput = { volume: 30000, readings: { freeChlorine: 0, ph: 8.2 } };
  const result = dosePlan(input);
  if (!result.ok) throw new Error('no plan');
  recordTest('first', input, true);
  markDone(keepTreatment(input, result.plan, 'first'));
}

async function openSettings() {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: /^(Settings|Configurações)$/ }));
  return user;
}

async function chooseFile(user: ReturnType<typeof userEvent.setup>, text: string) {
  const input = document.querySelector<HTMLInputElement>('input[type="file"]')!;
  await user.upload(input, new File([text], 'copy.json', { type: 'application/json' }));
}

test('restoring a saved copy brings everything back and reloads the app', async () => {
  fill();
  const before = saved();
  expect(Object.keys(before)).toHaveLength(7);
  const text = backupText();

  localStorage.clear();
  put('pool', { shape: 'litres', litres: 1000 });
  put('language', 'en');
  const user = await openSettings();
  await chooseFile(user, text);
  await user.click(await screen.findByRole('button', { name: 'Replace' }));

  expect(reload).toHaveBeenCalledOnce();
  expect(saved()).toEqual(before);
  cleanup();
  window.history.replaceState(null, '');
  render(<App />);
  expect(screen.getByText('Treatment in progress')).toBeTruthy();
  expect(document.documentElement.dataset.theme).toBe('dark');
});

test('what the file does not have is cleared, but not what belongs to the device', () => {
  put('pool', { shape: 'litres', litres: 30000 });
  const text = backupText();
  fill();
  put('install-dismissed', true);
  const data = readBackup(text);
  if (typeof data === 'string') throw new Error(data);

  expect(restoreBackup(data)).toBe(true);
  expect(saved()).toEqual({
    'pool-care:install-dismissed:v1': true,
    'pool-care:pool:v1': { shape: 'litres', litres: 30000 },
    'pool-care:products:v1': {},
    'pool-care:guide-picks:v1': {},
    'pool-care:history:v1': [],
  });
});

test('nothing changes when storage refuses the restored data', () => {
  fill();
  const data = readBackup(backupText());
  if (typeof data === 'string') throw new Error(data);
  put('pool', { shape: 'litres', litres: 1000 });
  const before = saved();
  const set = localStorage.setItem.bind(localStorage);
  let refused = false;
  vi.spyOn(localStorage, 'setItem').mockImplementation((key, value) => {
    if (!refused && key === 'pool-care:history:v1') {
      refused = true;
      throw new Error('full');
    }
    set(key, value);
  });

  expect(restoreBackup(data)).toBe(false);
  expect(saved()).toEqual(before);
});

test('cancelling the confirmation changes nothing', async () => {
  fill();
  const text = backupText();
  put('pool', { shape: 'litres', litres: 1000 });
  const before = saved();
  const user = await openSettings();
  await chooseFile(user, text);
  await user.click(await screen.findByRole('button', { name: 'Cancel' }));

  expect(screen.queryByRole('dialog')).toBeNull();
  expect(saved()).toEqual(before);
  expect(reload).not.toHaveBeenCalled();
});

const file = (data: unknown, version = 1, app = 'pool-care') =>
  JSON.stringify({ app, version, data });

test.each([
  ['an unrelated file', 'hello', /damaged or is not a copy/],
  ['another JSON file', '{"name":"x"}', /damaged or is not a copy/],
  ['a file of another app', file({}, 1, 'other'), /damaged or is not a copy/],
  ['a cut-off file', file({ theme: 'dark' }).slice(0, -3), /damaged or is not a copy/],
  ['a damaged pool', file({ pool: { shape: 'litres' } }), /damaged or is not a copy/],
  ['a damaged history', file({ history: [{ id: 'a' }] }), /damaged or is not a copy/],
  ['a damaged treatment', file({ treatment: {} }), /damaged or is not a copy/],
  ['an unknown value', file({ other: 1 }), /damaged or is not a copy/],
  ['an unknown version', file({}, 3), /a version this app does not know/],
])('%s is refused with a message and nothing changes', async (_, text, message) => {
  fill();
  const before = saved();
  const user = await openSettings();
  await chooseFile(user, text);

  await waitFor(() => expect(screen.getByRole('alert').textContent).toMatch(message));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(saved()).toEqual(before);
});

test('saving a copy downloads a dated file and says its name', async () => {
  fill();
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  const user = await openSettings();
  await user.click(screen.getByRole('button', { name: 'Save a copy' }));

  const link = click.mock.contexts[0] as HTMLAnchorElement;
  expect(link.download).toMatch(/^pool-care-\d{4}-\d{2}-\d{2}\.json$/);
  expect(screen.getByRole('status').textContent).toContain(link.download);
});
