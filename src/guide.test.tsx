import { act, render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test } from 'vitest';
import { App } from './app.tsx';
import { guideMessages } from './guide.messages.ts';
import { readingsMessages } from './readings.messages.ts';

const button = (name: string) => screen.getByRole('button', { name });
const title = () => screen.getByRole('heading', { level: 1 }).textContent;
const items = () => screen.getAllByRole('listitem').map((item) => item.textContent);

beforeEach(() => {
  localStorage.setItem('pool-care:pool:v1', JSON.stringify({ shape: 'litres', litres: 30000 }));
});

test.each([
  ['pt-BR', 'Água verde?', 'Água verde', 'Testar a água', 'Voltar'],
  ['en', 'Green water?', 'Green water', 'Test the water', 'Back'],
] as const)('%s: home opens the guide with every step and warning', async (...row) => {
  const [language, open, heading, main, back] = row;
  localStorage.setItem('pool-care:language:v1', JSON.stringify(language));
  const user = userEvent.setup();
  render(<App />);
  // The smaller button is below the main one.
  expect(button(main).compareDocumentPosition(button(open))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  await user.click(button(open));

  expect(title()).toBe(heading);
  const { steps, always } = guideMessages[language];
  expect(steps).toHaveLength(7);
  expect(items()).toEqual([
    ...steps,
    ...always,
    ...Object.values(readingsMessages[language].warnings),
  ]);

  await user.click(button(back));
  expect(title()).toBe('Pool Care');
  expect(button(open)).toBeTruthy();
});

test("one press of the phone's back returns home from the guide", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(button('Água verde?'));
  await act(() => window.history.back());
  expect(button('Testar a água')).toBeTruthy();
  expect(window.history.state?.steps ?? 0).toBe(0);
});
