import { execFileSync } from 'node:child_process';
import { render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import { App } from './app.tsx';

afterEach(() => {
  vi.unstubAllGlobals();
});

async function openSettings() {
  localStorage.setItem('pool-care:pool:v1', JSON.stringify({ shape: 'litres', litres: 30000 }));
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: 'Configurações' }));
  return user;
}

test('About shows the date and commit the app was built from, in both languages', async () => {
  vi.stubGlobal('__APP_VERSION__', { date: '2026-01-05', commit: 'abc1234' });
  const user = await openSettings();
  expect(screen.getByText('Versão: 5 de jan. de 2026 · abc1234')).toBeTruthy();
  await user.click(screen.getByRole('button', { name: 'English' }));
  expect(screen.getByText('Version: Jan 5, 2026 · abc1234')).toBeTruthy();
});

test('the build takes the version from the latest commit', async () => {
  const commit = execFileSync('git', ['log', '-1', '--abbrev=7', '--format=%h'], {
    encoding: 'utf8',
  }).trim();
  await openSettings();
  expect(screen.getByText(new RegExp(`^Versão: .+ · ${commit}$`))).toBeTruthy();
});

test('About says the version is unknown when the build had no history', async () => {
  vi.stubGlobal('__APP_VERSION__', null);
  const user = await openSettings();
  expect(screen.getByText('Versão: desconhecida')).toBeTruthy();
  await user.click(screen.getByRole('button', { name: 'English' }));
  expect(screen.getByText('Version: unknown')).toBeTruthy();
});

test('About says the app is not affiliated with the makers, in both languages', async () => {
  const user = await openSettings();
  expect(screen.getByText(/^Este aplicativo não é afiliado/)).toBeTruthy();
  await user.click(screen.getByRole('button', { name: 'English' }));
  expect(screen.getByText(/^This app is not affiliated with/)).toBeTruthy();
});
