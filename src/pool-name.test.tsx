// The chosen pool's name in the header of the screens that are about one pool.
import { render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test } from 'vitest';
import { App } from './app.tsx';
import { addPool, changePool, choosePool, FIRST_POOL } from './pool.storage.ts';

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const named = () => document.querySelector('header .header-pool')?.textContent;
const small = { shape: 'litres', litres: 5000 } as const;

type User = ReturnType<typeof userEvent.setup>;

beforeEach(() => {
  localStorage.setItem('pool-care:pool:v1', JSON.stringify({ shape: 'litres', litres: 30000 }));
  localStorage.setItem('pool-care:language:v1', '"en"');
});

/** Every step of the water test, then the plan. A low pH gives it something to do. */
async function testWater(user: User, expected: string | undefined) {
  for (let step = 0; step < 3; step++) {
    expect(named()).toBe(expected);
    if (step === 1) {
      const ph = screen.getByRole('textbox');
      await user.clear(ph);
      await user.type(ph, '6.8');
    }
    await user.click(button('Continue'));
  }
  expect(named()).toBe(expected);
  await user.click(button('See the plan'));
  expect(screen.getByRole('region', { name: 'What to do' })).toBeTruthy();
  expect(named()).toBe(expected);
}

/** Goes through every screen that is about one pool, and those that are not. */
async function tour(expected: string | undefined, pool?: RegExp) {
  const user = userEvent.setup();
  render(<App />);
  // With several pools, the tour starts from the page of one, whose title is its name.
  if (pool) await user.click(button(pool));

  await user.click(button('Test the water'));
  await testWater(user, expected);
  await user.click(button('Safety'));
  expect(named()).toBeUndefined();
  await user.click(button('Back'));
  expect(named()).toBe(expected);
  await user.click(button('Close'));

  await user.click(button('Continue treatment'));
  expect(named()).toBe(expected);
  await user.click(button('Retest'));
  await testWater(user, expected);
  await user.click(button('Close'));

  await user.click(button(/^Routine chlorine/));
  expect(named()).toBe(expected);
  await user.click(button('Back'));

  await user.click(button(/^Green water\?/));
  expect(named()).toBe(expected);
  await user.click(button('Back'));

  await user.click(button(/^Pool history/));
  expect(named()).toBe(expected);
  await user.click(button('Back'));

  if (pool) {
    await user.click(button(/^Pool products/));
    expect(named()).toBe(expected);
    await user.click(button('Back'));
    await user.click(button('Back'));
  }
  // The tabs are for all pools.
  await user.click(button('History'));
  expect(named()).toBeUndefined();
  await user.click(button('Products'));
  expect(named()).toBeUndefined();
  await user.click(button('Home'));
  await user.click(button('Settings'));
  expect(named()).toBeUndefined();
}

test('with one pool no screen names it', async () => {
  await tour(undefined);
});

test('with two pools each screen about one of them names the chosen one', async () => {
  const name = 'The pool behind the house by the mango t';
  choosePool(addPool(name, small)!);
  await tour(`Pool: ${name}`, /^The pool behind/);
});

test('a first pool left without a name is named as on Home, in the language in use', async () => {
  addPool('Spa', small);
  localStorage.setItem('pool-care:language:v1', '"pt-BR"');
  const user = userEvent.setup();
  render(<App />);
  await user.click(button(/^Minha piscina/));
  await user.click(button(/^Histórico da piscina/));
  expect(named()).toBe('Piscina: Minha piscina');
  changePool(FIRST_POOL, { name: 'Casa' });
  await user.click(button('Voltar'));
  await user.click(button(/^Histórico da piscina/));
  expect(named()).toBe('Piscina: Casa');
});
