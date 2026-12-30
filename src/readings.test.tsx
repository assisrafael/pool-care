import { render, screen, within } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test } from 'vitest';
import { App } from './app.tsx';
import { products } from './dosing/products.ts';

const button = (name: string) => screen.getByRole('button', { name });
const save = (key: string, value: unknown) =>
  localStorage.setItem(`pool-care:${key}:v1`, JSON.stringify(value));

const rectangle = { shape: 'rectangle', length: 8, width: 4, shallow: 1, deep: 1.8 };
const round = { shape: 'round', diameter: 4, shallow: 1, deep: 1.2 };

const labels = {
  freeChlorine: /^Cloro livre/,
  ph: /^pH/,
  alkalinity: /^Alcalinidade total/,
  cya: /^Ácido cianúrico/,
  hardness: /^Dureza cálcica \(/,
  fillHardness: /^Dureza cálcica da água/,
};
type Readings = Partial<Record<keyof typeof labels, string>>;

beforeEach(() => save('pool', rectangle));

async function open() {
  const user = userEvent.setup();
  const view = render(<App />);
  await user.click(button('Calcular doses'));
  return { user, view };
}

async function ask(readings: Readings) {
  const opened = await open();
  for (const [field, value] of Object.entries(readings)) {
    await opened.user.type(screen.getByLabelText(labels[field as keyof typeof labels]), value);
  }
  await opened.user.click(button('Ver o plano'));
  return opened;
}

const plan = () => screen.queryByRole('region', { name: 'O que fazer' });

/** Title and amount of each numbered step. */
function steps() {
  return [...document.querySelectorAll('.plan > ol > li')].map((step) => [
    step.querySelector('h3')!.textContent,
    step.querySelector('.amount')?.textContent,
  ]);
}

const later = 'calculada depois do novo teste';

test('EX-1: everything in range needs nothing, with the estimate notice', async () => {
  await ask({ freeChlorine: '2', ph: '7,4', alkalinity: '100', cya: '40', hardness: '300' });
  const shown = within(plan()!);
  expect(shown.getByText('Não é preciso adicionar nada.')).toBeTruthy();
  expect(shown.getByText(/^As doses são estimativas/)).toBeTruthy();
  expect(steps()).toEqual([]);
});

test.each([
  [
    { freeChlorine: '0,5', ph: '7,0', alkalinity: '50' },
    [
      ['Subir o pH', '290 g'],
      ['Subir a alcalinidade', later],
      ['Colocar cloro', '32 g'],
    ],
  ],
  [
    { freeChlorine: '0,5', ph: '7,4', alkalinity: '70' },
    [
      ['Subir a alcalinidade', '705 g'],
      ['Colocar cloro', '32 g'],
    ],
  ],
  [{ freeChlorine: '0,5', ph: '7,5', alkalinity: '100' }, [['Colocar cloro', '32 g']]],
])('EX-2: %o', async (readings, expected) => {
  save('pool', round);
  await ask(readings);
  expect(steps()).toEqual(expected);
  expect(within(plan()!).getByText(/^As doses são estimativas/)).toBeTruthy();
});

test('EX-3: drain first, then parts in kg, then the pH', async () => {
  save('products', { chlorine: 'P-LIQ' });
  const first = await ask({
    freeChlorine: '5',
    ph: '8',
    alkalinity: '150',
    cya: '120',
    hardness: '500',
    fillHardness: '50',
  });
  expect(steps()).toEqual([
    ['Trocar parte da água', 'trocar 67% da água (29,9 m³)'],
    ['Baixar a alcalinidade', later],
    ['Baixar a alcalinidade', later],
    ['Baixar a alcalinidade', later],
    ['Baixar o pH', later],
  ]);
  first.view.unmount();

  const part = await ask({
    freeChlorine: '2',
    ph: '8',
    alkalinity: '150',
    cya: '40',
    hardness: '200',
  });
  expect(steps()[0]).toEqual(['Baixar a alcalinidade', '1,08 kg']);
  part.view.unmount();

  await ask({ freeChlorine: '2', ph: '7,8', alkalinity: '120', cya: '40', hardness: '200' });
  expect(steps()).toEqual([['Baixar o pH', '448 g']]);
});

test('a step shows product, waiting time, retest and safety warnings', async () => {
  save('pool', round);
  save('products', { phUp: 'P-PHUL' });
  await ask({ freeChlorine: '2', ph: '7', alkalinity: '100' });
  const step = within(within(plan()!).getAllByRole('listitem')[0]!);
  expect(step.getByText(products['P-PHUL'].names['pt-BR'])).toBeTruthy();
  expect(step.getByText('138 mL')).toBeTruthy();
  expect(step.getByText('2 h')).toBeTruthy();
  expect(step.getByText('pH, alcalinidade')).toBeTruthy();
  expect(step.getByText(/^Nunca misture produtos de piscina/)).toBeTruthy();
});

test.each([
  [{ ph: '7,4', alkalinity: '100' }, 'Preencha este campo.'],
  [{ freeChlorine: '2', ph: '74', alkalinity: '100' }, 'O pH vai de 0 a 14.'],
  [{ freeChlorine: '-1', ph: '7,4', alkalinity: '100' }, 'Digite um número, zero ou maior.'],
  [
    { freeChlorine: '2', ph: '7,4', alkalinity: '100', cya: 'x' },
    'Digite um número, zero ou maior.',
  ],
])('%o gives a message and no plan', async (readings, message) => {
  await ask(readings);
  expect(screen.getByText(message)).toBeTruthy();
  expect(plan()).toBeNull();
});

test('the plan goes away on a change, and follows the language', async () => {
  const { user } = await ask({ freeChlorine: '0,5', ph: '7,5', alkalinity: '100' });
  await user.click(button('English'));
  const shown = within(screen.getByRole('region', { name: 'What to do' }));
  expect(shown.getByText(/^Doses are estimates/)).toBeTruthy();
  expect(screen.getByLabelText<HTMLInputElement>('pH').value).toBe('7.5');
  await user.type(screen.getByLabelText('pH'), '5');
  expect(screen.queryByRole('region', { name: 'What to do' })).toBeNull();
});

test('after an acid part a low pH is waited out', async () => {
  const { user } = await ask({ freeChlorine: '2', ph: '7', alkalinity: '140' });
  expect(steps()[0]![0]).toBe('Subir o pH');
  await user.click(screen.getByRole('checkbox', { name: /^Acabei de colocar/ }));
  await user.click(button('Ver o plano'));
  expect(steps()[0]![0]).toBe('Não colocar nada: deixar o filtro ligado');
});

const shockOption = () =>
  screen.getByRole<HTMLInputElement>('checkbox', { name: /^Quero fazer uma supercloração/ });

async function retype(user: ReturnType<typeof userEvent.setup>, readings: Readings) {
  for (const [field, value] of Object.entries(readings)) {
    const input = screen.getByLabelText(labels[field as keyof typeof labels]);
    await user.clear(input);
    await user.type(input, value);
  }
  await user.click(button('Ver o plano'));
}

test('EX-4: the shock dose is asked for, with its wait and swimming warning', async () => {
  save('pool', { shape: 'oval', length: 6, width: 3, shallow: 1, deep: 1.4 });
  save('products', { phDown: 'P-PHDD', chlorine: 'P-LIQ' });
  const { user } = await open();
  expect(shockOption().checked).toBe(false);
  await user.click(shockOption());
  await retype(user, {
    freeChlorine: '0,5',
    ph: '7,8',
    alkalinity: '110',
    cya: '40',
    hardness: '300',
  });
  expect(steps()).toEqual([
    ['Baixar o pH', '157 g'],
    ['Supercloração', '1,90 L'],
    ['Não colocar nada: deixar o filtro ligado', undefined],
  ]);

  await retype(user, { ph: '7,5', alkalinity: '105' });
  expect(steps()[0]).toEqual(['Supercloração', '1,90 L']);
  const step = within(within(plan()!).getAllByRole('listitem')[0]!);
  expect(step.getByText('4 h')).toBeTruthy();
  expect(step.getByText(/^Não nade. Espere 4 h/)).toBeTruthy();
  expect(step.getByText('Aplique depois do pôr do sol.')).toBeTruthy();

  await user.click(shockOption());
  expect(plan()).toBeNull();
  await retype(user, { freeChlorine: '14' });
  expect(steps()).toEqual([['Não colocar nada: deixar o filtro ligado', undefined]]);
  await retype(user, { freeChlorine: '2,5' });
  expect(steps()).toEqual([]);
});

test('no shock dose without the option, which starts off at each opening', async () => {
  const { user } = await ask({ freeChlorine: '0,5', ph: '7,5', alkalinity: '100' });
  expect(steps().map(([title]) => title)).toEqual(['Colocar cloro']);

  await user.click(shockOption());
  await user.click(button('Ver o plano'));
  expect(steps()[0]![0]).toBe('Supercloração');
  await user.click(button('English'));
  const shown = within(screen.getByRole('region', { name: 'What to do' }));
  expect(shown.getByRole('heading', { name: 'Shock dose' })).toBeTruthy();
  expect(shown.getByText(/^Do not swim\. Wait 4 h/)).toBeTruthy();

  await user.click(button('Back'));
  await user.click(button('Calculate doses'));
  expect(
    screen.getByRole<HTMLInputElement>('checkbox', { name: /^I want a shock dose/ }).checked,
  ).toBe(false);
});

const advice = /^Meça a alcalinidade total/;

test.each([
  [
    'EX-5',
    round,
    {},
    { freeChlorine: '0,5', ph: '6,9' },
    [
      ['Subir o pH', '352 g'],
      ['Colocar cloro', '32 g'],
    ],
  ],
  [
    'EX-6',
    rectangle,
    { phDown: 'P-PHDD', chlorine: 'P-LIQ' },
    { freeChlorine: '0,5', ph: '8,0' },
    [
      ['Baixar o pH', '269 g'],
      ['Baixar o pH', later],
      ['Colocar cloro', '487 mL'],
    ],
  ],
  [
    'EX-7',
    { shape: 'oval', length: 6, width: 3, shallow: 1, deep: 1.4 },
    { chlorine: 'P-LIQ' },
    { freeChlorine: '0,5', ph: '7,4' },
    [['Colocar cloro', '184 mL']],
  ],
])('%s: empty alkalinity gives a plan and advises measuring it', async (...example) => {
  const [, pool, chosen, readings, expected] = example;
  save('pool', pool);
  save('products', chosen);
  const { user } = await ask(readings);
  expect(steps()).toEqual(expected);
  expect(within(plan()!).getByText(advice)).toBeTruthy();
  // Nothing asks to retest a value that was not measured.
  const lists = [...plan()!.querySelectorAll('dd')].map((item) => item.textContent);
  expect(lists).not.toContainEqual(expect.stringMatching(/(^|, )alcalinidade/));

  await user.click(button('English'));
  expect(screen.getByText(/^Measure total alkalinity/)).toBeTruthy();
  expect(screen.getByLabelText('Total alkalinity (ppm) – optional')).toBeTruthy();
});

test.each(['x', '-1'])('an alkalinity of %s gives a message and no plan', async (alkalinity) => {
  await ask({ freeChlorine: '2', ph: '7,4', alkalinity });
  expect(screen.getByText('Digite um número, zero ou maior.')).toBeTruthy();
  expect(plan()).toBeNull();
});

test('without alkalinity, a low pH after a pH reducer part is waited out', async () => {
  const { user } = await ask({ freeChlorine: '2', ph: '7' });
  await user.click(screen.getByRole('checkbox', { name: /^Acabei de .* redutor de pH$/ }));
  await user.click(button('Ver o plano'));
  expect(steps()).toEqual([['Não colocar nada: deixar o filtro ligado', undefined]]);
});

test('readings are not kept', async () => {
  const { user } = await ask({ freeChlorine: '2', ph: '7,4', alkalinity: '100' });
  await user.click(button('Voltar'));
  await user.click(button('Calcular doses'));
  expect(screen.getByLabelText<HTMLInputElement>('pH').value).toBe('');
  expect(Object.keys(localStorage)).toEqual(['pool-care:pool:v1']);
});
