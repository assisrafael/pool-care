import { act, render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test } from 'vitest';
import { App } from './app.tsx';
import { guideMessages } from './guide.messages.ts';
import { offered } from './guide.tsx';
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
  // The main button is at the bottom of the page.
  expect(button(main).compareDocumentPosition(button(open))).toBe(Node.DOCUMENT_POSITION_PRECEDING);
  await user.click(button(open));

  expect(title()).toBe(heading);
  const { steps, always, calculate } = guideMessages[language];
  expect(steps).toHaveLength(8);
  const shown = items();
  expect(shown).toHaveLength(steps.length + always.length);
  // The dosing step ends with the way to the calculator, and two others with a product pick.
  [...steps, ...always].forEach((item, index) => expect(shown[index]!.startsWith(item)).toBe(true));
  expect(shown[3]).toBe(steps[3] + calculate);
  // Nothing picked, so no amounts.
  expect(document.querySelector('.amount')).toBeNull();
  const { warnings, warningsTitle } = readingsMessages[language];
  for (const warning of Object.values(warnings)) expect(screen.queryByText(warning)).toBeNull();
  expect(screen.getAllByRole('button', { name: warningsTitle })).toHaveLength(1);

  await user.click(button(back));
  expect(title()).toBe(language === 'en' ? 'My pool' : 'Minha piscina');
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

test.each(['Fechar', 'Ir para o início'])('from the guide, "%s" goes home', async (name) => {
  const user = await openFromGuide();
  if (name === 'Ir para o início') {
    await toLastScreen(user);
    await user.click(button('Ver o plano'));
  }
  await user.click(button(name));
  expect(button('Testar a água')).toBeTruthy();
  expect(atStart()).toBe(true);
});

const pickOf = (name: string) => screen.getByRole<HTMLSelectElement>('combobox', { name });
const offers = (name: string) => [...pickOf(name).options].slice(1).map((option) => option.value);
const amounts = () => [...document.querySelectorAll('.amount')].map((node) => node.textContent);

/** The pool of the worked examples: 44.8 m³. */
async function openGuide(language: 'pt-BR' | 'en' = 'en') {
  localStorage.setItem(
    'pool-care:pool:v1',
    JSON.stringify({ shape: 'rectangle', length: 8, width: 4, shallow: 1, deep: 1.8 }),
  );
  localStorage.setItem('pool-care:language:v1', JSON.stringify(language));
  const user = userEvent.setup();
  const app = render(<App />);
  await user.click(button(guideMessages[language].open));
  return { user, app };
}

test('every offered product has steps in both languages', () => {
  const ids = [...offered('algaecide'), ...offered('flocculant')];
  expect(ids).toHaveLength(5 + 7);
  for (const messages of Object.values(guideMessages)) {
    expect(Object.keys(messages.productSteps).sort()).toEqual([...ids].sort());
  }
});

test('an algaecide shows its amount, its gap from chlorine and the copper caution', async () => {
  const { user } = await openGuide();
  const { cautions, copper, productSteps } = guideMessages.en;
  await user.selectOptions(pickOf('Your algaecide'), 'PROD-HIDROAZUL-ALGCHOQUE');
  expect(amounts()).toEqual(['314 mL']);
  for (const caution of cautions.algaecide) expect(screen.getByText(caution)).toBeTruthy();
  expect(screen.getByText(copper)).toBeTruthy();
  expect(screen.getByText(productSteps['PROD-HIDROAZUL-ALGCHOQUE'][1]!)).toBeTruthy();

  // Copper free, and a range dosed at its upper end.
  await user.selectOptions(pickOf('Your algaecide'), 'PROD-GENCO-GENPOOL');
  expect(amounts()).toEqual(['1.34 L']);
  expect(screen.getByText(/range is 896 mL to 1\.34 L/)).toBeTruthy();
  expect(screen.queryByText(copper)).toBeNull();

  await user.selectOptions(pickOf('Your algaecide'), '');
  expect(amounts()).toEqual([]);
});

test.each([
  ['PROD-SUALL-SULFATO', '1.79 kg', null],
  ['PROD-HIDROALL-HIDROFLOC', '269 mL', null],
  ['PROD-GENCO-SULFATO', '1.79 kg', '717 g'],
] as const)('flocculant %s shows its amount and steps', async (id, amount, raiser) => {
  const { user } = await openGuide();
  const { drainNeeded, productSteps, phRaiser } = guideMessages.en;
  expect(screen.getByText(drainNeeded)).toBeTruthy();
  await user.selectOptions(pickOf('Your flocculant'), id);
  expect(amounts()).toEqual([amount]);
  for (const step of productSteps[id]) expect(screen.getByText(step)).toBeTruthy();
  if (raiser) expect(screen.getByText(phRaiser(raiser))).toBeTruthy();
});

test('both picks are still there after reopening the app', async () => {
  const { user, app } = await openGuide('pt-BR');
  await user.selectOptions(pickOf('Seu algicida'), 'PROD-HIDROAZUL-ALGCHOQUE');
  await user.selectOptions(pickOf('Seu floculante'), 'PROD-SUALL-SULFATO');
  app.unmount();
  window.history.replaceState(null, '');
  await openGuide('pt-BR');
  expect(pickOf('Seu algicida').value).toBe('PROD-HIDROAZUL-ALGCHOQUE');
  expect(pickOf('Seu floculante').value).toBe('PROD-SUALL-SULFATO');
  expect(amounts()).toEqual(['314 mL', '1,79 kg']);
});

test('only ticked products are offered', async () => {
  localStorage.setItem(
    'pool-care:products:v1',
    JSON.stringify({
      // A maintenance algaecide is not for a green pool, so all the shock ones are offered.
      algaecide: ['PROD-HTH-ALGMANUT'],
      flocculant: ['PROD-SUALL-SULFATO'],
    }),
  );
  await openGuide();
  expect(offers('Your algaecide')).toHaveLength(5);
  expect(offers('Your flocculant')).toEqual(['PROD-SUALL-SULFATO']);
});
