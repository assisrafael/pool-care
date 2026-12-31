import { render, screen, within } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test } from 'vitest';
import { App } from './app.tsx';
import { products } from './dosing/products.ts';
import { Frame } from './frame.tsx';
import { LanguageProvider, useLanguage } from './i18n.tsx';
import { loadPool } from './pool.storage.ts';
import { readingsMessages } from './readings.messages.ts';
import { ReadingsScreen } from './readings.tsx';

const button = (name: string) => screen.getByRole('button', { name });
const save = (key: string, value: unknown) =>
  localStorage.setItem(`pool-care:${key}:v1`, JSON.stringify(value));

const rectangle = { shape: 'rectangle', length: 8, width: 4, shallow: 1, deep: 1.8 };
const round = { shape: 'round', diameter: 4, shallow: 1, deep: 1.2 };

const labels = {
  freeChlorine: /^Cloro livre/,
  ph: /^pH$/,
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
  await user.click(button('Testar a água'));
  // A plan of an earlier opening is kept, so a new test asks first.
  if (screen.queryByRole('dialog')) await user.click(button('Fazer novo teste'));
  return { user, view };
}

type User = ReturnType<typeof userEvent.setup>;

function SwitchLanguage() {
  const { language, setLanguage } = useLanguage();
  const other = language === 'en' ? 'pt-BR' : 'en';
  return (
    <button type="button" onClick={() => setLanguage(other)}>
      {other === 'en' ? 'English' : 'Português'}
    </button>
  );
}

/** The readings screen and its header beside a language switch, which they do not have. */
async function openWithSwitch() {
  const user = userEvent.setup();
  const view = render(
    <LanguageProvider>
      <SwitchLanguage />
      <Frame>
        <ReadingsScreen
          pool={loadPool()!}
          onClose={() => {}}
          onDone={() => {}}
          onRetest={() => {}}
        />
      </Frame>
    </LanguageProvider>,
  );
  return { user, view };
}

const input = (field: keyof typeof labels) =>
  screen.getByRole<HTMLInputElement>('textbox', { name: labels[field] });
const next = () => button('Continuar');
const skip = () => button('Pular: não testei a alcalinidade');
const back = () => button('Voltar');
const close = () => button('Fechar');
const title = () => screen.getByRole('heading', { level: 2 });
const progress = () => screen.getByRole('progressbar').getAttribute('aria-valuetext');

async function enter(user: User, field: keyof typeof labels, value: string) {
  await user.clear(input(field));
  if (value) await user.type(input(field), value);
}

/** Walks the screens from the first one; a missing alkalinity is skipped. */
async function walk(user: User, readings: Readings) {
  for (const field of ['freeChlorine', 'ph', 'alkalinity'] as const) {
    const value = readings[field];
    if (field === 'alkalinity' && value === undefined) await user.click(skip());
    else {
      await enter(user, field, value ?? '');
      await user.click(next());
    }
  }
}

async function ask(readings: Readings, opener = open) {
  const opened = await opener();
  await walk(opened.user, readings);
  // An impossible value keeps one on its screen.
  if (screen.queryByRole('button', { name: 'Ver o plano' })) {
    for (const field of ['cya', 'hardness', 'fillHardness'] as const) {
      const value = readings[field];
      if (value !== undefined) await enter(opened.user, field, value);
    }
    await opened.user.click(button('Ver o plano'));
  }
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
  expect(plan()!.firstElementChild!.textContent).toBe('Não é preciso adicionar nada.');
  expect(plan()!.lastElementChild).toBe(shown.getByRole('button', { name: 'Ir para o início' }));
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

test('a step shows product, waiting time and retest', async () => {
  save('pool', round);
  save('products', { phUp: 'P-PHUL' });
  await ask({ freeChlorine: '2', ph: '7', alkalinity: '100' });
  const step = within(within(plan()!).getAllByRole('listitem')[0]!);
  expect(step.getByText(products['P-PHUL'].names['pt-BR'])).toBeTruthy();
  expect(step.getByText('138 mL')).toBeTruthy();
  expect(step.getByText('2 h')).toBeTruthy();
  expect(step.getByText('pH, alcalinidade')).toBeTruthy();
});

test.each([
  ['pt-BR', 'Cloro e ácido nunca podem se encontrar.', 'Nunca misture dois tipos de cloro.'],
  ['en', 'Chlorine and acid must never meet.', 'Never mix two kinds of chlorine.'],
] as const)('%s: each step shows only its own warnings', async (language, acid, chlorines) => {
  save('products', { phDown: 'P-PHDD' });
  const { user } = await openWithSwitch();
  // Alkalinity (acid), then chlorine.
  await walk(user, { freeChlorine: '0,5', ph: '7,4', alkalinity: '150' });
  await user.click(button('Ver o plano'));
  if (language === 'en') await user.click(button('English'));
  const { warnings, warningsTitle } = readingsMessages[language];
  const cards = () => [...document.querySelectorAll<HTMLElement>('.plan > ol > li')];
  const shown = (card: HTMLElement) =>
    [...card.querySelectorAll('.step-warning')].map((line) => {
      expect(line.closest('details')).toBeNull();
      return line.textContent;
    });
  const general = (card: HTMLElement) =>
    Object.values(warnings).filter((warning) => card.textContent!.includes(warning));

  const last = cards().length - 1;
  expect(cards().map(shown)).toEqual([...Array(last).fill([acid]), [acid, chlorines]]);
  expect(cards().map(general)).toEqual([...Array(last).fill([]), [warnings['SAFE-4']]]);
  expect(cards()[last]!.querySelector('details')!.textContent).toContain(warnings['SAFE-4']);
  expect(screen.queryByText(warnings['SAFE-1'])).toBeNull();
  expect(screen.getAllByRole('button', { name: warningsTitle })).toHaveLength(1);
});

test('a shock step shows both short lines and the fourth warning in its details', async () => {
  const { user } = await open();
  await walk(user, { freeChlorine: '0,5', ph: '7,4', alkalinity: '100' });
  await user.click(shockOption());
  await user.click(button('Ver o plano'));
  const card = within(plan()!).getAllByRole('listitem')[0]!;
  expect(card.querySelector('h3')!.textContent).toBe('Supercloração');
  expect([...card.querySelectorAll('.step-warning')].map((line) => line.textContent)).toEqual([
    'Cloro e ácido nunca podem se encontrar.',
    'Nunca misture dois tipos de cloro.',
  ]);
  const { warnings } = readingsMessages['pt-BR'];
  expect(Object.values(warnings).filter((warning) => card.textContent!.includes(warning))).toEqual([
    warnings['SAFE-4'],
  ]);
});

test('raising alkalinity and adding stabiliser have no warnings', async () => {
  await ask({ freeChlorine: '2', ph: '7,4', alkalinity: '50', cya: '20', hardness: '300' });
  expect(steps()).toHaveLength(2);
  expect(plan()!.querySelectorAll('.step-warning, h4')).toHaveLength(0);
  const { warnings } = readingsMessages['pt-BR'];
  for (const warning of Object.values(warnings)) expect(screen.queryByText(warning)).toBeNull();
});

test('each card shows waiting time and retest, with the rest one tap away', async () => {
  const { user } = await ask({ freeChlorine: '0,5', ph: '7,0', alkalinity: '50' });
  const cards = [...plan()!.querySelectorAll<HTMLElement>('ol > li')];
  const details = cards.map((card) => card.querySelector('details'));
  // Raising pH and alkalinity has nothing left to put in details.
  expect(details.map((item) => item?.open)).toEqual([undefined, undefined, false]);
  expect(cards.map((card) => card.querySelector('.step-number')!.textContent)).toEqual([
    'Passo 1',
    'Passo 2',
    'Passo 3',
  ]);
  for (const card of cards) {
    for (const term of ['Espera (com o filtro ligado)', 'Testar de novo']) {
      expect(within(card).getByText(term).closest('details')).toBeNull();
    }
  }

  await user.click(details[2]!.querySelector('summary')!);
  expect(details[2]!.open).toBe(true);
});

test('the plan is a screen of its own, with the estimate note after the steps', async () => {
  await ask({ freeChlorine: '0,5', ph: '7,5', alkalinity: '100' });
  expect(document.activeElement).toBe(plan());
  const heading = screen.getByRole('heading', { level: 1 });
  expect(heading.textContent).toBe('O que fazer');
  expect(heading.className).toBe('');
  expect(screen.queryByRole('progressbar')).toBeNull();
  expect(screen.queryByRole('textbox')).toBeNull();
  const after = (first: Element, second: Element) =>
    first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING;
  const estimate = screen.getByText(/^As doses são estimativas/);
  expect(after(plan()!.querySelector('ol')!, estimate)).toBeTruthy();
  expect(after(estimate, button('Ir para o início'))).toBeTruthy();
});

test('back from the plan keeps the values, and the plan follows a change', async () => {
  const { user } = await ask({ freeChlorine: '0,5', ph: '7,5', alkalinity: '100', cya: '40' });
  const first = steps();
  await user.click(back());
  expect(plan()).toBeNull();
  expect(progress()).toBe('Etapa 4 de 4');
  expect(document.activeElement).toBe(title());
  expect(input('cya').value).toBe('40');

  await user.click(button('Ver o plano'));
  expect(steps()).toEqual(first);

  await user.click(back());
  await user.click(shockOption());
  await user.click(button('Ver o plano'));
  expect(steps()[0]![0]).toBe('Supercloração');
});

test.each(['Ir para o início', 'Fechar'])('"%s" on the plan goes home', async (name) => {
  const { user } = await ask({ freeChlorine: '0,5', ph: '7,5', alkalinity: '100' });
  await user.click(button(name));
  expect(plan()).toBeNull();
  expect(button('Testar a água')).toBeTruthy();
});

test.each([
  [{ ph: '7,4' }, 'freeChlorine', 'Digite um valor.'],
  [{ freeChlorine: '-1' }, 'freeChlorine', 'Digite um número, zero ou maior.'],
  [{ freeChlorine: '2' }, 'ph', 'Digite um valor.'],
  [{ freeChlorine: '2', ph: '74' }, 'ph', 'O pH vai de 0 a 14.'],
  [
    { freeChlorine: '2', ph: '7,4', alkalinity: 'x' },
    'alkalinity',
    'Digite um número, zero ou maior.',
  ],
  [
    { freeChlorine: '2', ph: '7,4', alkalinity: '-1' },
    'alkalinity',
    'Digite um número, zero ou maior.',
  ],
] as const)('%o stays on its screen with a message', async (readings, field, message) => {
  const { user } = await open();
  for (const [name, value] of Object.entries(readings)) {
    if (screen.queryByRole('textbox', { name: labels[name as keyof typeof labels] })) {
      await enter(user, name as keyof typeof labels, value);
      await user.click(next());
    }
  }
  // A value left out above is emptied here.
  if (!(field in readings)) {
    await enter(user, field, '');
    await user.click(next());
  }
  expect(screen.getByText(message)).toBeTruthy();
  expect(input(field)).toBe(document.activeElement);
  expect(screen.queryByRole('button', { name: 'Ver o plano' })).toBeNull();
  expect(plan()).toBeNull();
});

test('an impossible value on the last screen gives a message and no plan', async () => {
  await ask({ freeChlorine: '2', ph: '7,4', alkalinity: '100', cya: 'x' });
  expect(screen.getByText('Digite um número, zero ou maior.')).toBeTruthy();
  expect(input('cya')).toBe(document.activeElement);
  expect(plan()).toBeNull();
});

test('the plan follows the language', async () => {
  const { user } = await ask(
    { freeChlorine: '0,5', ph: '7,5', alkalinity: '100', cya: '40' },
    openWithSwitch,
  );
  await user.click(button('English'));
  const shown = within(screen.getByRole('region', { name: 'What to do' }));
  expect(shown.getByText(/^Doses are estimates/)).toBeTruthy();
  expect(shown.getByRole('button', { name: 'Go to home' })).toBeTruthy();
});

test('going back and switching language keep the values', async () => {
  const { user } = await openWithSwitch();
  await enter(user, 'freeChlorine', '0,5');
  await user.click(next());
  await enter(user, 'ph', '7,8');
  await user.click(button('English'));
  expect(input('ph').value).toBe('7.8');
  await user.click(button('Back'));
  expect(screen.getByRole<HTMLInputElement>('textbox').value).toBe('0.5');
  await user.click(button('Continue'));
  expect(screen.getByRole<HTMLInputElement>('textbox').value).toBe('7.8');
  await user.click(button('Continue'));
  await user.click(button('Continue'));
  await user.type(screen.getByLabelText('Calcium hardness (ppm) – optional'), '450.5');
  await user.click(button('Português'));
  expect(input('hardness').value).toBe('450,5');
  await user.click(back());
  await user.click(next());
  expect(input('hardness').value).toBe('450,5');
});

test('each screen is announced, shows its progress and works by keyboard', async () => {
  const { user } = await open();
  for (const [index, name] of ['Cloro livre', 'pH', 'Alcalinidade total'].entries()) {
    expect(document.activeElement).toBe(title());
    expect(title().textContent).toBe(name);
    expect(progress()).toBe(`Etapa ${index + 1} de 4`);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('textbox'));
    await user.keyboard('{Enter}');
  }
  expect(document.activeElement).toBe(title());
  expect(progress()).toBe('Etapa 4 de 4');
  button('Ver o plano').focus();
  await user.keyboard('{Enter}');
  expect(plan()).toBe(document.activeElement);

  await user.click(close());
  expect(screen.queryByRole('progressbar')).toBeNull();
});

test('each reading screen shows its name once', async () => {
  const { user } = await open();
  for (const name of ['Cloro livre', 'pH', 'Alcalinidade total']) {
    // The ideal range and the unit do not repeat it.
    expect(screen.getAllByText(new RegExp(`^${name}`))).toEqual([title()]);
    await user.click(next());
  }
});

test('a double click does not confirm the next screen', async () => {
  const { user } = await open();
  await user.dblClick(next());
  expect(title().textContent).toBe('pH');
  expect(progress()).toBe('Etapa 2 de 4');
});

test('a skipped alkalinity stays skipped, with no assumed value', async () => {
  const { user } = await open();
  await walk(user, { freeChlorine: '2', ph: '7,4' });
  // On the last screen the note names the reading; on its own screen the title does.
  const skipped = 'Pulada, sem valor informado.';
  expect(screen.getByText('Alcalinidade total: pulada, sem valor informado.')).toBeTruthy();
  expect(document.querySelectorAll('.progress .skipped')).toHaveLength(1);

  await user.click(back());
  expect(screen.getByText(skipped)).toBeTruthy();
  expect(screen.queryByRole('textbox')).toBeNull();
  expect(screen.getAllByText(/Alcalinidade total/)).toEqual([title()]);
  await user.click(next());
  expect(screen.getByText(/^Alcalinidade total: pulada/)).toBeTruthy();

  await user.click(back());
  await user.click(button('Informar a alcalinidade'));
  expect(input('alkalinity').value).toBe('100');
  await user.click(next());
  expect(screen.queryByText(/pulada/i)).toBeNull();
  expect(document.querySelectorAll('.progress .skipped')).toHaveLength(0);
});

test('after an acid part a low pH is waited out', async () => {
  const { user } = await ask({ freeChlorine: '2', ph: '7', alkalinity: '140' });
  expect(steps()[0]![0]).toBe('Subir o pH');
  await user.click(back());
  await user.click(screen.getByRole('checkbox', { name: /^Acabei de colocar/ }));
  await user.click(button('Ver o plano'));
  expect(steps()[0]![0]).toBe('Não colocar nada: deixar o filtro ligado');
});

const shockOption = () =>
  screen.getByRole<HTMLInputElement>('checkbox', { name: /^Quero fazer uma supercloração/ });

/** From the plan: goes back to the first screen, changes the readings and asks for the plan again. */
async function retype(user: User, readings: Readings) {
  for (let screens = 0; screens < 4; screens++) await user.click(back());
  for (const field of ['freeChlorine', 'ph', 'alkalinity'] as const) {
    const value = readings[field];
    if (value !== undefined) await enter(user, field, value);
    await user.click(next());
  }
  for (const field of ['cya', 'hardness'] as const) {
    const value = readings[field];
    if (value !== undefined) await enter(user, field, value);
  }
  await user.click(button('Ver o plano'));
}

test('EX-4: the shock dose is asked for, with its wait and swimming warning', async () => {
  save('pool', { shape: 'oval', length: 6, width: 3, shallow: 1, deep: 1.4 });
  save('products', { phDown: 'P-PHDD', chlorine: 'P-LIQ' });
  const { user } = await ask({
    freeChlorine: '0,5',
    ph: '7,8',
    alkalinity: '110',
    cya: '40',
    hardness: '300',
  });
  await user.click(back());
  expect(shockOption().checked).toBe(false);
  await user.click(shockOption());
  await user.click(button('Ver o plano'));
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

  await user.click(back());
  await user.click(shockOption());
  await user.click(button('Ver o plano'));
  await retype(user, { freeChlorine: '14' });
  expect(steps()).toEqual([['Não colocar nada: deixar o filtro ligado', undefined]]);
  await retype(user, { freeChlorine: '2,5' });
  expect(steps()).toEqual([]);
});

test('no shock dose without the option, which starts off at each opening', async () => {
  const { user } = await ask({ freeChlorine: '0,5', ph: '7,5', alkalinity: '100' });
  expect(steps().map(([title]) => title)).toEqual(['Colocar cloro']);

  await user.click(back());
  await user.click(shockOption());
  await user.click(button('Ver o plano'));
  expect(steps()[0]![0]).toBe('Supercloração');

  await user.click(button('Fechar'));
  await user.click(button('Testar a água'));
  await user.click(button('Fazer novo teste'));
  for (let step = 0; step < 3; step++) await user.click(next());
  expect(shockOption().checked).toBe(false);
});

test('the shock dose follows the language', async () => {
  const { user } = await ask({ freeChlorine: '0,5', ph: '7,5', alkalinity: '100' }, openWithSwitch);
  await user.click(back());
  await user.click(shockOption());
  await user.click(button('Ver o plano'));
  await user.click(button('English'));
  const shown = within(screen.getByRole('region', { name: 'What to do' }));
  expect(shown.getByRole('heading', { name: 'Shock dose' })).toBeTruthy();
  expect(shown.getByText(/^Do not swim\. Wait 4 h/)).toBeTruthy();
});

test('the high chlorine message depends on the shock, in both languages', async () => {
  const { user } = await ask({ freeChlorine: '5', ph: '7,4', alkalinity: '100' }, openWithSwitch);
  expect(within(plan()!).getByText(/^Cloro livre alto: não coloque mais cloro/)).toBeTruthy();

  await user.click(back());
  await user.click(shockOption());
  await user.click(button('Ver o plano'));
  expect(plan()!.textContent).not.toMatch(/não coloque mais cloro/);
  expect(within(plan()!).getByText(/o cloro deste plano é para a supercloração/)).toBeTruthy();

  await user.click(button('English'));
  const shown = screen.getByRole('region', { name: 'What to do' });
  expect(shown.textContent).not.toMatch(/add no chlorine/);
  expect(within(shown).getByText(/the chlorine in this plan is for the shock/)).toBeTruthy();
});

test.each(['P-CAH', 'P-DIC', 'P-TRI', 'P-LIQ'])(
  'hard water that draining cannot fix gets liquid chlorine, with %s chosen',
  async (chlorine) => {
    save('products', { chlorine });
    const { user } = await ask(
      {
        freeChlorine: '0,5',
        ph: '7,4',
        alkalinity: '100',
        cya: '80',
        hardness: '500',
        fillHardness: '300',
      },
      openWithSwitch,
    );
    await user.click(back());
    await user.click(shockOption());
    await user.click(button('Ver o plano'));
    expect(steps()[0]![0]).toBe('Supercloração');
    const step = within(within(plan()!).getAllByRole('listitem')[0]!);
    expect(step.getByText(products['P-LIQ'].names['pt-BR'])).toBeTruthy();
    expect(step.getByText(/^Cloro e ácido/)).toBeTruthy();
    const reason = /este plano usa cloro líquido, e não hipoclorito de cálcio/;
    expect(within(plan()!).queryByText(reason) !== null).toBe(chlorine !== 'P-LIQ');
    expect(plan()!.textContent).not.toMatch(/usa cloro granulado/);

    await user.click(button('English'));
    const shown = screen.getByRole('region', { name: 'What to do' });
    const english = /this plan uses liquid chlorine, not calcium hypochlorite/;
    expect(within(shown).queryByText(english) !== null).toBe(chlorine !== 'P-LIQ');
    expect(shown.textContent).not.toMatch(/uses granular chlorine/);
    // The saved choice stays.
    expect(JSON.parse(localStorage.getItem('pool-care:products:v1')!)).toEqual({ chlorine });
  },
);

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
])('%s: skipped alkalinity gives a plan and advises measuring it', async (...example) => {
  const [, pool, chosen, readings, expected] = example;
  save('pool', pool);
  save('products', chosen);
  const { user } = await ask(readings, openWithSwitch);
  expect(steps()).toEqual(expected);
  expect(within(plan()!).getByText(advice)).toBeTruthy();
  // Nothing asks to retest a value that was not measured.
  const lists = [...plan()!.querySelectorAll('dd')].map((item) => item.textContent);
  expect(lists).not.toContainEqual(expect.stringMatching(/(^|, )alcalinidade/));

  await user.click(button('English'));
  const shown = within(screen.getByRole('region', { name: 'What to do' }));
  expect(shown.getByText(/^Measure total alkalinity/)).toBeTruthy();
  expect(shown.getByText('Total alkalinity: skipped, no value entered.')).toBeTruthy();
});

test('without alkalinity, a low pH after a pH reducer part is waited out', async () => {
  const { user } = await ask({ freeChlorine: '2', ph: '7' });
  await user.click(back());
  await user.click(screen.getByRole('checkbox', { name: /^Acabei de .* redutor de pH$/ }));
  await user.click(button('Ver o plano'));
  expect(steps()).toEqual([['Não colocar nada: deixar o filtro ligado', undefined]]);
});

test('readings are not kept', async () => {
  const { user } = await ask({ freeChlorine: '0,5', ph: '8', alkalinity: '100' });
  await user.click(button('Fechar'));
  await user.click(button('Testar a água'));
  await user.click(button('Fazer novo teste'));
  expect(input('freeChlorine').value).toBe('2');
  await user.click(next());
  expect(input('ph').value).toBe('7,4');
  // Only the plan that was shown is on the device, and its test in the history.
  expect(Object.keys(localStorage).sort()).toEqual([
    'pool-care:history:v1',
    'pool-care:pool:v1',
    'pool-care:treatment:v1',
  ]);
});

test('back goes one screen at a time, and from the first one home', async () => {
  const { user } = await open();
  await enter(user, 'freeChlorine', '3');
  await walk(user, { freeChlorine: '3', ph: '7,8', alkalinity: '90' });
  for (const step of [3, 2, 1]) {
    await user.click(back());
    expect(progress()).toBe(`Etapa ${step} de 4`);
    expect(document.activeElement).toBe(title());
  }
  expect(input('freeChlorine').value).toBe('3');
  await user.click(back());
  expect(screen.queryByRole('progressbar')).toBeNull();
  expect(button('Testar a água')).toBeTruthy();
});

test.each([0, 1, 2, 3])(
  'close on screen %i goes home and discards the readings',
  async (screens) => {
    const { user } = await open();
    await enter(user, 'freeChlorine', '3');
    for (let step = 0; step < screens; step++) await user.click(next());
    await user.click(close());
    expect(screen.queryByRole('progressbar')).toBeNull();
    await user.click(button('Testar a água'));
    expect(progress()).toBe('Etapa 1 de 4');
    expect(input('freeChlorine').value).toBe('2');
  },
);

const warnings = () =>
  [...document.querySelectorAll('.check-value')].filter((item) => item.textContent);

test.each([
  ['cya', '200', '201'],
  ['hardness', '1000', '1001'],
  ['fillHardness', '1000', '1001'],
] as const)('%s warns above %s, not on it, and never blocks', async (field, limit, beyond) => {
  const { user } = await open();
  await walk(user, { freeChlorine: '2', ph: '7,4', alkalinity: '100' });
  // The refill water is only asked for with a hard pool water.
  if (field === 'fillHardness') await enter(user, 'hardness', '500');
  expect(warnings()).toHaveLength(0);

  await enter(user, field, limit);
  expect(warnings()).toHaveLength(0);
  await enter(user, field, beyond);
  expect(warnings()).toHaveLength(1);
  expect(input(field).getAttribute('aria-describedby')).toBe(warnings()[0]!.id);
  await enter(user, field, limit);
  expect(warnings()).toHaveLength(0);

  await enter(user, field, beyond);
  await user.click(button('Ver o plano'));
  expect(plan()).toBeTruthy();
});

test('an implausible dial value can be continued to the plan', async () => {
  const { user } = await open();
  await enter(user, 'freeChlorine', '25');
  expect(warnings()).toHaveLength(1);
  await walk(user, { freeChlorine: '25', ph: '9', alkalinity: '400' });
  await user.click(button('Ver o plano'));
  expect(plan()).toBeTruthy();
});

test('a skipped alkalinity and empty optional fields have no warning', async () => {
  const { user } = await open();
  await walk(user, { freeChlorine: '2', ph: '7,4' });
  expect(warnings()).toHaveLength(0);
  await user.click(back());
  expect(warnings()).toHaveLength(0);
});

test.each([
  ['an outdoor', false],
  ['an indoor', true],
])('%s pool with low cyanuric acid', async (_, indoor) => {
  save('pool', { ...rectangle, indoor });
  await ask({ freeChlorine: '2', ph: '7,4', alkalinity: '100', cya: '20', hardness: '300' });
  const titles = steps().map(([title]) => title);
  if (indoor) expect(titles).toEqual([]);
  else expect(titles).toEqual([expect.stringMatching(/estabilizante/i)]);
});

const card = (index = 0) => within(within(plan()!).getAllByRole('listitem')[index]!);
const offered = (index = 0) =>
  card(index)
    .queryAllByRole('radio')
    .map((radio) => radio.parentElement!.textContent);

test.each([
  [
    'PROD-HTH-PHPO',
    'HTH Elevador de pH Pó',
    'Quantidade pela dose do fabricante.',
    'Amount from the maker’s dose figures.',
  ],
  [
    'PROD-HTH-SMART',
    'HTH Cloro Granulado Smart',
    'Quantidade calculada pela concentração do produto.',
    'Amount from the product’s strength.',
  ],
])('%s: the step names the product and the basis of its amount', async (id, name, pt, en) => {
  save('products', id.includes('PH') ? { phUp: [id] } : { chlorine: [id] });
  const { user } = await ask(
    { freeChlorine: id.includes('PH') ? '2' : '0,5', ph: id.includes('PH') ? '7' : '7,4' },
    openWithSwitch,
  );
  expect(plan()!.textContent).toContain(name);
  expect(card().getByText(pt)).toBeTruthy();
  expect(offered()).toEqual([]);
  await user.click(button('English'));
  const shown = screen.getByRole('region', { name: 'What to do' });
  expect(shown.textContent).toContain(name);
  expect(within(shown).getByText(en)).toBeTruthy();
});

test('generic defaults show no basis and no switch', async () => {
  await ask({ freeChlorine: '0,5', ph: '7', alkalinity: '100' });
  expect(plan()!.textContent).not.toMatch(/Quantidade (pela|calculada pela)/);
  expect(within(plan()!).queryByRole('radio')).toBeNull();
});

test('switching between two pH raisers updates the step and is remembered', async () => {
  save('products', { phUp: ['PROD-HTH-PHPO', 'PROD-HTH-PHLIQ'] });
  const readings = { freeChlorine: '2', ph: '7', alkalinity: '100' };
  const { user, view } = await ask(readings);
  expect(offered()).toEqual(['HTH Elevador de pH Pó', 'HTH Elevador de pH Líquido']);
  expect(card().getByText('224 g')).toBeTruthy();
  expect(card().getByText('6 h')).toBeTruthy();

  await user.click(card().getByRole('radio', { name: 'HTH Elevador de pH Líquido' }));
  expect(card().getByText('448 mL')).toBeTruthy();
  expect(card().getByText('2 h')).toBeTruthy();
  // The options stay where they were.
  expect(offered()).toEqual(['HTH Elevador de pH Pó', 'HTH Elevador de pH Líquido']);

  view.unmount();
  await ask(readings);
  expect(card().getByText('448 mL')).toBeTruthy();
  expect(offered()).toEqual(['HTH Elevador de pH Pó', 'HTH Elevador de pH Líquido']);
});

test('the arrow keys go through every option of the switch', async () => {
  // Saved with the last option in use.
  save('products', { chlorine: ['P-LIQ', 'PROD-HTH-SMART', 'P-CAH'] });
  const { user } = await ask({ freeChlorine: '0,5', ph: '7,4', alkalinity: '100' });
  const order = [
    products['P-CAH'].names['pt-BR'],
    products['P-LIQ'].names['pt-BR'],
    'HTH Cloro Granulado Smart',
  ];
  const radios = () => card().getAllByRole<HTMLInputElement>('radio');
  expect(offered()).toEqual(order);
  await user.click(radios()[0]!);
  for (const next of [1, 2]) {
    await user.keyboard('{ArrowDown}');
    expect(offered()).toEqual(order);
    expect(radios().findIndex((radio) => radio.checked)).toBe(next);
  }
});

const everyChlorine = [
  'PROD-GENCO-LE',
  'P-CAH',
  'P-LIQ',
  'P-TRI',
  'PROD-HTH-10EM1',
  'PROD-HTH-SMART',
];

test('a shock step offers no stabilised chlorine, tablets or product without a strength', async () => {
  save('products', { chlorine: everyChlorine });
  const { user } = await ask({ freeChlorine: '0,5', ph: '7,4', alkalinity: '100', cya: '40' });
  // A routine step may use stabilised chlorine.
  expect(offered().join()).toContain('Genco L.E.');
  await user.click(back());
  await user.click(shockOption());
  await user.click(button('Ver o plano'));
  expect(offered()).toEqual([
    products['P-CAH'].names['pt-BR'],
    products['P-LIQ'].names['pt-BR'],
    'HTH Cloro Granulado Smart',
  ]);
  // The chosen one is replaced, as before, and picking another ends that.
  expect(plan()!.textContent).toMatch(/O cloro escolhido não serve/);
  await user.click(card().getByRole('radio', { name: 'HTH Cloro Granulado Smart' }));
  expect(plan()!.textContent).not.toMatch(/O cloro escolhido não serve/);
});

test('hard water offers no calcium hypochlorite', async () => {
  save('products', { chlorine: everyChlorine });
  await ask({
    freeChlorine: '0,5',
    ph: '7,4',
    alkalinity: '100',
    hardness: '500',
    fillHardness: '300',
  });
  const step = steps().findIndex(([title]) => title === 'Colocar cloro');
  expect(offered(step).join()).toContain('Genco L.E.');
  expect(offered(step).join()).not.toMatch(/HTH|hipoclorito de cálcio/);
});

const routine = () => document.querySelector<HTMLElement>('.plan .routine');
const inRange = { freeChlorine: '2', ph: '7,4', alkalinity: '100', cya: '40', hardness: '300' };

test('with nothing to do, the owner’s chlorine shows as a daily dose, in both languages', async () => {
  save('products', { chlorine: ['PROD-GENCO-LE'] });
  const { user } = await ask(inRange, openWithSwitch);
  expect(plan()!.firstElementChild!.textContent).toBe('Não é preciso adicionar nada.');
  const card = within(routine()!);
  expect(routine()!.textContent).toContain('Genco L.E.');
  expect(card.getByText('134 g')).toBeTruthy();
  expect(card.getByText('Todo dia.')).toBeTruthy();
  expect(card.getByText('Cloro e ácido nunca podem se encontrar.')).toBeTruthy();
  expect(card.getByText('Nunca misture dois tipos de cloro.')).toBeTruthy();
  expect(card.getByText(readingsMessages['pt-BR'].warnings['SAFE-4'])).toBeTruthy();
  expect(button('Cuidados')).toBeTruthy();

  await user.click(button('English'));
  expect(within(routine()!).getByText('Every day.')).toBeTruthy();
});

test('tablets show their count and how long one lasts', async () => {
  save('products', { chlorine: ['PROD-GENCO-T200'] });
  await ask(inRange);
  expect(routine()!.querySelector('.amount')!.textContent).toBe('2 pastilhas de 200 g');
  expect(within(routine()!).getByText('Uma pastilha dura de 7 a 10 dias.')).toBeTruthy();
});

test.each([
  ['the default chlorine', {}],
  ['a product without a dose', { chlorine: ['PROD-HTH-SMART'] }],
])('%s says there is no routine dose', async (_, chosen) => {
  save('products', chosen);
  await ask(inRange);
  expect(within(routine()!).getByText('Este cloro não tem dose de rotina publicada.')).toBeTruthy();
  expect(routine()!.querySelector('.amount, .step-warning')).toBeNull();
});

test('high cyanuric acid gives the reason in place of a stabilised dose', async () => {
  save('products', { chlorine: ['PROD-GENCO-LE'] });
  await ask({ ...inRange, cya: '60' });
  expect(
    within(routine()!).getByText('Ácido cianúrico alto: não coloque cloro estabilizado.'),
  ).toBeTruthy();
  expect(routine()!.querySelector('.amount')).toBeNull();
});

test('a plan with steps has no routine dose', async () => {
  save('products', { chlorine: ['PROD-GENCO-LE'] });
  await ask({ ...inRange, freeChlorine: '0,5' });
  expect(steps()).toHaveLength(1);
  expect(routine()).toBeNull();
});
