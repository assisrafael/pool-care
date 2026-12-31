import { act, render, screen, within } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { App } from './app.tsx';

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const card = () => screen.queryByRole('region', { name: 'Tratamento em andamento' });
const openCard = () => button('Continuar o tratamento');
const plan = () => screen.queryByRole('region', { name: 'O que fazer' });
const dialog = () => screen.queryByRole('dialog');
const saved = () => localStorage.getItem('pool-care:treatment:v1');
const phoneBack = () => act(() => window.history.back());
const save = (key: string, value: unknown) =>
  localStorage.setItem(`pool-care:${key}:v1`, JSON.stringify(value));

beforeEach(() => save('pool', { shape: 'litres', litres: 30000 }));

type User = ReturnType<typeof userEvent.setup>;

/** From the first reading screen to the plan, with a free chlorine that needs adding or not. */
async function readings(user: User, chlorine = '0,5') {
  const value = screen.getByRole<HTMLInputElement>('textbox', { name: /^Cloro livre/ });
  await user.clear(value);
  await user.type(value, chlorine);
  for (let i = 0; i < 3; i++) await user.click(button('Continuar'));
  await user.click(button('Ver o plano'));
}

/** Opens the app, works out a plan and goes home with "Ir para o início". */
async function treat(chlorine?: string) {
  const user = userEvent.setup();
  const view = render(<App />);
  await user.click(button('Testar a água'));
  await readings(user, chlorine);
  const text = plan()!.textContent;
  await user.click(button('Ir para o início'));
  return { user, view, text };
}

test.each(['Ir para o início', 'Fechar'])(
  '"%s" keeps the plan, shown again after reopening',
  async (name) => {
    const user = userEvent.setup();
    const first = render(<App />);
    expect(card()).toBeNull();
    await user.click(button('Testar a água'));
    await readings(user);
    const text = plan()!.textContent;
    await user.click(button(name));
    first.unmount();

    render(<App />);
    expect(card()!.textContent).toMatch(
      /^Tratamento em andamentoColocar cloro.+ · \d+ gContinuar o tratamento$/,
    );
    await user.click(openCard());
    expect(plan()!.textContent).toBe(text);
    await phoneBack();
    expect(card()).toBeTruthy();
    expect(window.history.state?.steps ?? 0).toBe(0);
  },
);

test('a kept plan does not follow a pool or product edited later', async () => {
  const { user, view, text } = await treat();
  view.unmount();
  save('pool', { shape: 'litres', litres: 90000 });
  save('products', { chlorine: ['P-LIQ'] });
  render(<App />);
  await user.click(openCard());
  expect(plan()!.textContent).toBe(text);
});

test('the product switched on a kept plan is kept', async () => {
  save('products', { chlorine: ['P-CAH', 'P-LIQ'] });
  const { user, view } = await treat();
  await user.click(openCard());
  const liquid = () => screen.getByRole<HTMLInputElement>('radio', { name: /Cloro líquido/ });
  await user.click(liquid());
  expect(liquid().checked).toBe(true);
  const text = plan()!.textContent;
  view.unmount();

  render(<App />);
  expect(card()!.textContent).toMatch(/ mLContinuar o tratamento$/);
  await user.click(openCard());
  expect(plan()!.textContent).toBe(text);
  expect(liquid().checked).toBe(true);
});

test('with a treatment, its card comes first and the water test is secondary', async () => {
  await treat();
  const main = screen.getByRole('main');
  const [pencil, first, second] = within(main).getAllByRole('button');
  expect(pencil).toBe(button('Editar Minha piscina'));
  expect(card()!.contains(first!)).toBe(true);
  expect(first!.className).toBe('primary');
  expect(second).toBe(button('Testar a água'));
  expect(second!.className).toBe('');
  expect(screen.queryByRole('button', { name: 'Testar de novo' })).toBeNull();
});

test('readings left before the plan are discarded', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(button('Testar a água'));
  await user.click(button('Continuar'));
  await user.click(button('Fechar'));
  expect(card()).toBeNull();
  expect(saved()).toBeNull();
});

test('a plan with nothing to do is not kept', async () => {
  await treat('2');
  expect(card()).toBeNull();
  expect(saved()).toBeNull();
});

test('going back to change a reading replaces the plan without asking', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(button('Testar a água'));
  await readings(user);
  const before = saved();
  for (let i = 0; i < 4; i++) await phoneBack();
  await readings(user, '0');
  expect(dialog()).toBeNull();
  expect(saved()).not.toBe(before);
});

test('ending asks first, then removes the card', async () => {
  const { user } = await treat();
  await user.click(openCard());
  await user.click(button('Encerrar tratamento'));
  await user.click(within(dialog()!).getByRole('button', { name: 'Manter tratamento' }));
  expect(dialog()).toBeNull();
  expect(saved()).not.toBeNull();

  await user.click(button('Encerrar tratamento'));
  await user.click(within(dialog()!).getByRole('button', { name: 'Encerrar tratamento' }));
  await act(async () => {});
  expect(button('Cloro de rotina')).toBeTruthy();
  expect(card()).toBeNull();
  expect(saved()).toBeNull();
});

test.each([
  ['home', []],
  ['the guide', ['Água verde?']],
])('a new test from %s asks first and keeps the old plan until a new one', async (_, path) => {
  const { user } = await treat();
  const before = saved();
  for (const name of path) await user.click(button(name));
  const start = () => button(path.length ? /^Calcular/ : 'Testar a água');

  await user.click(start());
  await user.click(within(dialog()!).getByRole('button', { name: 'Manter tratamento' }));
  expect(dialog()).toBeNull();
  expect(screen.queryByRole('progressbar')).toBeNull();
  expect(saved()).toBe(before);

  await user.click(start());
  await user.click(within(dialog()!).getByRole('button', { name: 'Fazer novo teste' }));
  expect(screen.getByRole('progressbar')).toBeTruthy();
  expect(saved()).toBe(before);
  await readings(user, '0');
  expect(saved()).not.toBe(before);
});

const input = { volume: 30, readings: { freeChlorine: 0, ph: 7.4 } };
const step = { kind: 'chlorine', waitHours: 2, retest: [], warnings: [], notes: [] };
const good = { input, plan: { steps: [step], advice: [], swimming: false } };

test('a well formed saved treatment is shown', () => {
  save('treatment', good);
  render(<App />);
  expect(card()).toBeTruthy();
});

test.each([
  'not json',
  'null',
  '{}',
  JSON.stringify({ ...good, input: { ...input, readings: {} } }),
  JSON.stringify({ ...good, input: { ...input, ticked: { chlorine: 'P-LIQ' } } }),
  JSON.stringify({ ...good, plan: { ...good.plan, steps: [] } }),
  JSON.stringify({ ...good, plan: { ...good.plan, steps: [{ ...step, kind: 'x' }] } }),
  JSON.stringify({ ...good, plan: { ...good.plan, steps: [{ ...step, catalogueId: 'x' }] } }),
  JSON.stringify({ ...good, plan: { ...good.plan, advice: ['toString'] } }),
])('a damaged saved treatment %s is ignored', (text) => {
  localStorage.setItem('pool-care:treatment:v1', text);
  render(<App />);
  expect(card()).toBeNull();
  expect(button('Testar a água')).toBeTruthy();
});

/** Only the date is faked, so that the clicks still run on real timers. */
const clock = (day: number, hour: number) => vi.setSystemTime(new Date(2026, 11, day, hour));
const steps = () => [...document.querySelectorAll<HTMLElement>('.plan > ol > li')];
const inStep = (index: number) => within(steps()[index]!);
const press = (user: User, name: string) => user.click(button(name));

/** A kept plan of a 6 hour step, a step with no amount yet and a wait. */
const long = {
  input,
  plan: {
    steps: [
      {
        ...step,
        kind: 'raisePh',
        product: 'P-BAR',
        dose: { amount: 290, unit: 'g' },
        waitHours: 6,
      },
      { ...step, kind: 'lowerPh', product: 'P-PHDL' },
      { ...step, kind: 'wait', waitHours: 24 },
    ],
    advice: [],
    swimming: false,
  },
};

async function openPlan() {
  const user = userEvent.setup();
  const view = render(<App />);
  await user.click(openCard());
  return { user, view };
}

describe('marking steps done', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    clock(30, 14);
    save('treatment', long);
  });
  afterEach(() => vi.useRealTimers());

  test('a 6 hour step done at 14:00 shows 20:00 on the plan and on home', async () => {
    const { user } = await openPlan();
    expect(screen.getAllByRole('button', { name: 'Feito' })).toHaveLength(1);
    await press(user, 'Feito');
    expect(inStep(0).getByText('Feito: 14:00')).toBeTruthy();
    expect(inStep(0).getByText('Testar de novo: 20:00')).toBeTruthy();
    expect(steps()[0]!.querySelector('.amount')!.textContent).toBe('290 g');
    expect(inStep(1).getByRole('button', { name: 'Feito' })).toBeTruthy();
    await press(user, 'Ir para o início');
    await act(async () => {});
    expect(card()!.textContent).toBe(
      'Tratamento em andamentoBaixar o pHpH− Menos líquido; redutor de pHTestar de novo: 20:00Continuar o tratamento',
    );
  });

  test('the day is shown when the retest is not today, and home drops a wait that is over', async () => {
    clock(30, 22);
    const { user, view } = await openPlan();
    await press(user, 'Feito');
    expect(inStep(0).getByText(/^Testar de novo: qui\.?, 04:00$/)).toBeTruthy();
    view.unmount();
    clock(31, 5);
    render(<App />);
    expect(card()!.textContent).toBe(
      'Tratamento em andamentoBaixar o pHpH− Menos líquido; redutor de pHContinuar o tratamento',
    );
  });

  test('a changed or typed amount is kept after reopening', async () => {
    const { user, view } = await openPlan();
    await press(user, 'Feito');
    await press(user, 'Alterar quantidade');
    const field = () => screen.getByRole<HTMLInputElement>('textbox');
    expect(field().value).toBe('290');
    await user.clear(field());
    await press(user, 'Salvar');
    expect(screen.getByText('Digite um número, 1 ou maior.')).toBeTruthy();
    await user.type(field(), '1.200');
    await press(user, 'Salvar');

    await press(user, 'Feito');
    expect(inStep(1).getByText('não informada')).toBeTruthy();
    await press(user, 'Informar quantidade');
    expect(screen.getByRole('textbox', { name: 'Quantidade colocada (mL)' })).toBeTruthy();
    await user.type(field(), '150');
    await press(user, 'Salvar');

    // Nothing goes in the water while waiting.
    await press(user, 'Feito');
    expect(inStep(2).queryByRole('button', { name: /quantidade/ })).toBeNull();
    view.unmount();

    render(<App />);
    expect(card()!.textContent).toMatch(/^Tratamento em andamentoTodos os passos feitos/);
    await user.click(openCard());
    expect(steps()[0]!.querySelector('.amount')!.textContent).toBe('1,20 kg');
    expect(steps()[1]!.querySelector('.amount')!.textContent).toBe('150 mL');
  });

  test('only the last step marked can be undone', async () => {
    const { user } = await openPlan();
    await press(user, 'Feito');
    await press(user, 'Feito');
    expect(inStep(0).queryByRole('button', { name: 'Desfazer' })).toBeNull();
    await press(user, 'Desfazer');
    await press(user, 'Desfazer');
    expect(screen.queryByText(/^Feito:/)).toBeNull();
    expect(inStep(0).getByRole('button', { name: 'Feito' })).toBeTruthy();
    expect(JSON.parse(saved()!).done).toEqual([]);
  });
});

test('a done step keeps its product, and going back keeps it done', async () => {
  save('products', { chlorine: ['P-CAH', 'P-LIQ'] });
  const user = userEvent.setup();
  render(<App />);
  await user.click(button('Testar a água'));
  await readings(user);
  expect(screen.getAllByRole('radio')).toHaveLength(2);
  await press(user, 'Feito');
  expect(screen.queryByRole('radio')).toBeNull();
  await phoneBack();
  await press(user, 'Ver o plano');
  expect(button('Desfazer')).toBeTruthy();
});

test('switching a later product leaves the done step as it was done', async () => {
  save('products', { chlorine: ['P-CAH', 'P-LIQ'] });
  const user = userEvent.setup();
  render(<App />);
  await user.click(button('Testar a água'));
  const chlorine = screen.getByRole('textbox', { name: /^Cloro livre/ });
  await user.clear(chlorine);
  await user.type(chlorine, '0,5');
  await user.click(button('Continuar'));
  await user.clear(screen.getByRole('textbox', { name: /^pH/ }));
  await user.type(screen.getByRole('textbox', { name: /^pH/ }), '7,0');
  for (let i = 0; i < 2; i++) await user.click(button('Continuar'));
  await user.click(button('Ver o plano'));
  await press(user, 'Feito');
  const first = steps()[0]!.textContent;

  await user.click(screen.getByRole('radio', { name: /Cloro líquido/ }));
  expect(steps()[0]!.textContent).toBe(first);
  expect(JSON.parse(saved()!).done).toHaveLength(1);
  expect(JSON.parse(saved()!).plan.steps.at(-1).product).toBe('P-LIQ');
});

describe('retesting', () => {
  const kept = () => JSON.parse(saved()!);
  const retest = () => button('Testar de novo');
  const partLabel = /^Acabei de colocar uma parte/;

  /** From the first reading screen to the last one, with a low pH and a high alkalinity. */
  async function toLast(user: User) {
    const type = async (name: RegExp, value: string) => {
      const field = screen.getByRole('textbox', { name });
      await user.clear(field);
      await user.type(field, value);
    };
    await press(user, 'Continuar');
    await type(/^pH/, '7,0');
    await press(user, 'Continuar');
    await type(/^Alcalinidade/, '150');
    await press(user, 'Continuar');
  }

  beforeEach(() => save('treatment', { ...long, started: 1 }));

  test('values out of range give a new plan in the same treatment, followed by home', async () => {
    const { user } = await openPlan();
    await press(user, 'Feito');
    const first = kept();
    await user.click(retest());
    expect(dialog()).toBeNull();
    await readings(user);

    expect(kept().started).toBe(1);
    expect(kept().done).toEqual(first.done);
    expect(kept().plan.steps[0]).toEqual(first.plan.steps[0]);
    expect(kept().plan.steps.map((s: { kind: string }) => s.kind)).toEqual(['raisePh', 'chlorine']);
    expect(steps()).toHaveLength(2);
    expect(inStep(0).queryByRole('button', { name: 'Desfazer' })).toBeNull();
    expect(inStep(0).queryByText(/^Testar de novo:/)).toBeNull();
    await press(user, 'Ir para o início');
    await act(async () => {});
    expect(card()!.textContent).toMatch(
      /^Tratamento em andamentoColocar cloro.+ · \d+ gContinuar o tratamento$/,
    );
  });

  test('everything in range ends the treatment and shows the routine dose', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(openCard());
    await user.click(retest());
    await readings(user, '2');
    expect(screen.getByText('Cloro de rotina, para manter a água assim')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Testar de novo' })).toBeNull();
    expect(saved()).toBeNull();
    await press(user, 'Ir para o início');
    await act(async () => {});
    expect(card()).toBeNull();
    expect(screen.queryByRole('button', { name: 'Testar de novo' })).toBeNull();
  });

  test('going back from a retest that ended the treatment returns home', async () => {
    const { user } = await openPlan();
    await user.click(retest());
    await readings(user, '2');
    for (let i = 0; i < 5; i++) await phoneBack();
    await act(async () => {});
    expect(button('Cloro de rotina')).toBeTruthy();
    expect(window.history.state?.steps ?? 0).toBe(0);
  });

  test('closing a retest half way leaves the plan and its done steps', async () => {
    const { user } = await openPlan();
    await press(user, 'Feito');
    const before = saved();
    await user.click(retest());
    await press(user, 'Continuar');
    await press(user, 'Fechar');
    await act(async () => {});
    expect(saved()).toBe(before);
    await user.click(openCard());
    expect(inStep(0).getByRole('button', { name: 'Desfazer' })).toBeTruthy();
  });

  test('a retest from the first plan starts empty, and back returns to the plan', async () => {
    localStorage.removeItem('pool-care:treatment:v1');
    const user = userEvent.setup();
    render(<App />);
    await press(user, 'Testar a água');
    await readings(user);
    const before = saved();
    await user.click(retest());
    await act(async () => {});
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('1');
    await phoneBack();
    expect(plan()).toBeTruthy();
    expect(saved()).toBe(before);
    await phoneBack();
    expect(card()).toBeTruthy();
    expect(window.history.state?.steps ?? 0).toBe(0);
  });

  test.each([
    ['lowerAlkalinity', 150],
    ['lowerPh', undefined],
  ])('after a %s part the option starts ticked and can be unticked', async (kind, alkalinity) => {
    save('treatment', {
      input: { ...input, readings: { ...input.readings, ...(alkalinity && { alkalinity }) } },
      plan: { ...long.plan, steps: [{ ...step, kind }] },
      done: [{ at: Date.now() }],
    });
    const user = userEvent.setup();
    render(<App />);
    await user.click(openCard());
    await user.click(retest());
    await toLast(user);
    const option = screen.getByRole<HTMLInputElement>('checkbox', { name: partLabel });
    expect(option.checked).toBe(true);
    await user.click(option);
    await press(user, 'Ver o plano');
    expect(kept().input.afterAcidPart).toBe(false);
  });

  test('after any other step the option starts unticked', async () => {
    const { user } = await openPlan();
    await press(user, 'Feito');
    await user.click(retest());
    await toLast(user);
    expect(screen.getByRole<HTMLInputElement>('checkbox', { name: partLabel }).checked).toBe(false);
  });

  test('a product switched after a retest keeps every step of the new plan', async () => {
    save('products', { chlorine: ['P-CAH', 'P-LIQ'] });
    const { user } = await openPlan();
    await press(user, 'Feito');
    await user.click(retest());
    await readings(user);
    await user.click(screen.getByRole('radio', { name: /Cloro líquido/ }));
    expect(kept().plan.steps.map((s: { kind: string }) => s.kind)).toEqual(['raisePh', 'chlorine']);
    expect(kept().plan.steps[1].product).toBe('P-LIQ');
  });
});
