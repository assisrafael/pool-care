import { render, screen } from '@testing-library/preact';
import { expect, test } from 'vitest';
import { App } from './app.tsx';

test('the first page shows the app name', () => {
  render(<App />);
  expect(screen.getByRole('heading', { level: 1, name: 'Pool Care' })).toBeTruthy();
});
