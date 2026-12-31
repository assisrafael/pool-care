// A pool with a product list of its own, apart from the one the pools share.
import { cleanup, render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test } from 'vitest';
import { App } from './app.tsx';
import { backupText, readBackup, restoreBackup } from './backup.storage.ts';
import { addPool, choosePool, FIRST_POOL, removePool } from './pool.storage.ts';
import {
  chosenProducts,
  loadChoices,
  loadOwnChoices,
  loadSharedChoices,
  saveChoices,
  startOwnList,
} from './products.storage.ts';

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const query = (name: string | RegExp) => screen.queryByRole('button', { name });
const small = { shape: 'litres', litres: 5000 } as const;

beforeEach(() => {
  localStorage.setItem('pool-care:pool:v1', JSON.stringify({ shape: 'litres', litres: 30000 }));
  localStorage.setItem('pool-care:language:v1', '"en"');
  localStorage.setItem('pool-care:products:v1', JSON.stringify({ chlorine: ['P-LIQ', 'P-CAH'] }));
});

async function openProducts(pool?: RegExp) {
  cleanup();
  window.history.replaceState(null, '');
  const user = userEvent.setup();
  render(<App />);
  // With a `pool`, its own screen of products; without, the tab with the shared list.
  if (pool) {
    await user.click(button(pool));
    await user.click(button(/^Pool products/));
  } else await user.click(button('Products'));
  return user;
}

test('two pools share the list until one has its own', () => {
  const spa = addPool('Spa', small)!;
  choosePool(spa);
  saveChoices({ chlorine: ['P-CAH'] });
  choosePool(FIRST_POOL);
  expect(loadChoices().chlorine).toEqual(['P-CAH']);

  choosePool(spa);
  startOwnList();
  expect(loadChoices()).toEqual(loadSharedChoices());
  saveChoices({ chlorine: ['P-LIQ'] });
  expect(chosenProducts().chlorine).toBe('P-LIQ');
  choosePool(FIRST_POOL);
  expect(chosenProducts().chlorine).toBe('P-CAH');
  saveChoices({});
  choosePool(spa);
  expect(loadChoices().chlorine).toEqual(['P-LIQ']);
});

test('with one pool there is no new control', async () => {
  await openProducts();
  expect(query('Use its own list')).toBeNull();
  expect(query('Use the shared list')).toBeNull();
});

test('a pool gets its own list, and going back asks first', async () => {
  choosePool(addPool('Spa', small)!);
  const user = await openProducts(/^Spa/);
  expect(screen.getByText('Spa uses the shared list.')).toBeTruthy();
  await user.click(button('Use its own list'));
  expect(screen.getByText('This list is for Spa only.')).toBeTruthy();
  await user.click(button(/^Remove .*sodium hypochlorite/i));
  expect(loadOwnChoices()?.chlorine).toEqual(['P-CAH']);
  expect(loadSharedChoices().chlorine).toEqual(['P-LIQ', 'P-CAH']);

  await user.click(button('Use the shared list'));
  expect(screen.getByRole('dialog').textContent).toContain('Discard Spa’s own list');
  await user.click(button('Keep'));
  expect(loadOwnChoices()?.chlorine).toEqual(['P-CAH']);

  await user.click(button('Use the shared list'));
  await user.click(button('Discard'));
  expect(loadOwnChoices()).toBeUndefined();
  expect(screen.getByText('Spa uses the shared list.')).toBeTruthy();
  expect(screen.getByRole('radio', { name: /sodium hypochlorite/i })).toBeTruthy();
  expect(query('Undo')).toBeNull();
});

test('the only pool left still shows its own list and can go back', async () => {
  const spa = addPool('Spa', small)!;
  choosePool(spa);
  startOwnList();
  removePool(FIRST_POOL);
  cleanup();
  const user = userEvent.setup();
  render(<App />);
  await user.click(button(/^Pool products/));
  expect(screen.getByText('This list is for Spa only.')).toBeTruthy();
  await user.click(button('Use the shared list'));
  await user.click(button('Discard'));
  expect(query('Use its own list')).toBeNull();
});

test('the Products tab shows the shared list, whatever list a pool has', async () => {
  choosePool(addPool('Spa', small)!);
  startOwnList();
  const user = await openProducts();
  expect(query('Use the shared list')).toBeNull();
  await user.click(button(/^Remove .*sodium hypochlorite/i));
  expect(loadSharedChoices().chlorine).toEqual(['P-CAH']);
  expect(loadOwnChoices()?.chlorine).toEqual(['P-LIQ', 'P-CAH']);
});

test('a backup keeps which pools have their own list, and removing one drops it', () => {
  const spa = addPool('Spa', small)!;
  choosePool(spa);
  startOwnList();
  saveChoices({ chlorine: ['P-CAH'] });
  const data = readBackup(backupText());
  if (typeof data === 'string') throw new Error(data);
  localStorage.clear();

  expect(restoreBackup(data)).toBe(true);
  expect(loadOwnChoices(spa)).toEqual({ chlorine: ['P-CAH'] });
  expect(loadOwnChoices(FIRST_POOL)).toBeUndefined();
  expect(loadSharedChoices().chlorine).toEqual(['P-LIQ', 'P-CAH']);

  expect(removePool(spa)).toBe(true);
  expect(backupText()).not.toContain('own-products');
});

test('a backup made before pools had their own list still restores', () => {
  const data = readBackup(
    JSON.stringify({
      app: 'pool-care',
      version: 2,
      data: { current: FIRST_POOL, pools: [{ id: FIRST_POOL }] },
    }),
  );
  expect(typeof data).toBe('object');
});
