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
] as const)('%s: home opens the guide with every step and one safety link', async (...row) => {
  const [language, open, heading, main, back] = row;
  localStorage.setItem('pool-care:language:v1', JSON.stringify(language));
  const user = userEvent.setup();
  render(<App />);
  // The smaller button is below the main one.
  expect(button(main).compareDocumentPosition(button(open))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  await user.click(button(open));

  expect(title()).toBe(heading);
  const { steps, always, calculate } = guideMessages[language];
  expect(steps).toHaveLength(7);
  expect(items()).toEqual([
    // The dosing step ends with the way to the calculator.
    ...steps.map((step, index) => (index === 3 ? step + calculate : step)),
    ...always,
  ]);
  const { warnings, warningsTitle } = readingsMessages[language];
  for (const warning of Object.values(warnings)) expect(screen.queryByText(warning)).toBeNull();
  expect(screen.getAllByRole('button', { name: warningsTitle })).toHaveLength(1);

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

const shock = () => screen.getByRole<HTMLInputElement>('checkbox', { name: /supercloração/ });
const atStart = () => (window.history.state?.steps ?? 0) === 0;
const planSteps = () =>
  [...document.querySelectorAll('.plan > ol > li h3')].map((heading) => heading.textContent);

async function openFromGuide() {
  const user = userEvent.setup();
  render(<App />);
  await user.click(button('Água verde?'));
  await user.click(button('Calcular as doses'));
  return user;
}

async function toLastScreen(user: ReturnType<typeof userEvent.setup>) {
  for (let i = 0; i < 3; i++) await user.click(button('Continuar'));
}

test('from the guide, shock starts ticked and is in the plan until unticked', async () => {
  const user = await openFromGuide();
  await toLastScreen(user);
  expect(shock().checked).toBe(true);
  await user.click(button('Ver o plano'));
  expect(planSteps()).toContain('Supercloração');

  await user.click(button('Voltar'));
  await user.click(shock());
  await user.click(button('Ver o plano'));
  expect(planSteps()).not.toContain('Supercloração');

  // The choice is kept while going back through the screens.
  await user.click(button('Voltar'));
  await user.click(button('Voltar'));
  await user.click(button('Continuar'));
  expect(shock().checked).toBe(false);
});

test('from the guide, back goes one screen at a time, down to the guide and home', async () => {
  const user = await openFromGuide();
  await toLastScreen(user);
  for (const step of ['3', '2', '1']) {
    await act(() => window.history.back());
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe(step);
  }
  await user.click(button('Voltar'));
  expect(title()).toBe('Água verde');
  await act(() => window.history.back());
  expect(button('Testar a água')).toBeTruthy();
  expect(atStart()).toBe(true);

  // From home the option is not ticked.
  await user.click(button('Testar a água'));
  await toLastScreen(user);
  expect(shock().checked).toBe(false);
});

test.each(['Fechar', 'Concluído'])('from the guide, "%s" goes home', async (name) => {
  const user = await openFromGuide();
  if (name === 'Concluído') {
    await toLastScreen(user);
    await user.click(button('Ver o plano'));
  }
  await user.click(button(name));
  expect(button('Testar a água')).toBeTruthy();
  expect(atStart()).toBe(true);
});
