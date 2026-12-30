import { render, screen, within } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test } from 'vitest';
import { App } from './app.tsx';
import { defaultProducts, products, type ProductId } from './dosing/products.ts';
import { chosenProducts, groups, productsOf } from './products.storage.ts';

const key = 'pool-care:products:v1';
const button = (name: string) => screen.getByRole('button', { name });
const group = (name: string) => within(screen.getByRole('group', { name }));
const radio = (groupName: string, name: RegExp) =>
  group(groupName).getByRole<HTMLInputElement>('radio', { name });

async function open(settings = 'Configurações', card = 'Meus produtos') {
  const user = userEvent.setup();
  const view = render(<App />);
  await user.click(button(settings));
  await user.click(button(card));
  return { user, view };
}

beforeEach(() => {
  localStorage.setItem('pool-care:pool:v1', JSON.stringify({ shape: 'litres', litres: 30000 }));
});

test('every product is in exactly one group, and each default is in its own', () => {
  expect(groups.flatMap(productsOf).sort()).toEqual(Object.keys(products).sort());
  expect(chosenProducts({})).toEqual(defaultProducts);
});

test('with no choice each group uses the default and says which it is', async () => {
  await open();
  expect(radio('Cloro', /^Sem escolha/).checked).toBe(true);
  expect(
    group('Cloro').getByText(`Usando o produto padrão: ${products['P-CAH'].names['pt-BR']}`),
  ).toBeTruthy();
  expect(screen.getAllByText(/^Usando o produto padrão:/)).toHaveLength(groups.length);
});

test('a choice is still there after reopening, and can be undone', async () => {
  const first = await open();
  await first.user.click(radio('Cloro', /hipoclorito de sódio/));
  await first.user.click(radio('Baixar o pH e a alcalinidade', /extra forte/));
  first.view.unmount();

  const { user } = await open();
  expect(radio('Cloro', /hipoclorito de sódio/).checked).toBe(true);
  expect(group('Cloro').queryByText(/^Usando o produto padrão/)).toBeNull();
  expect(chosenProducts()).toEqual({
    ...defaultProducts,
    chlorine: 'P-LIQ',
    phDown: 'P-PHDX',
    alkalinityDown: 'P-PHDX',
  });

  await user.click(radio('Cloro', /^Sem escolha/));
  expect(chosenProducts().chlorine).toBe('P-CAH');
  await user.click(button('Voltar'));
  expect(screen.getByRole('heading', { level: 1, name: 'Configurações' })).toBeTruthy();
});

test.each<[ProductId, string]>([
  ['P-CAH', 'Available chlorine: 65%'],
  ['P-BAR', 'Strength: 90–100%'],
  ['P-PHDD', 'Strength: at least 50%'],
  ['P-PHDL', 'Strength: not published by the maker'],
  ['P-CAL', 'Strength: about 74%'],
])('%s shows its name and strength, in English too', async (id, strength) => {
  localStorage.setItem('pool-care:language:v1', '"en"');
  await open('Settings', 'My products');
  const option = screen.getByText(products[id].names.en, { selector: 'span' });
  expect(option.querySelector('small')?.textContent).toBe(strength);
});

test.each([
  '{"chlorine":"P-GONE"}',
  '{"chlorine":"P-BAR"}',
  '{"chlorine":7}',
  '"P-LIQ"',
  'null',
  'not json',
])('saved choice %s falls back to the default', async (saved) => {
  localStorage.setItem(key, saved);
  await open();
  expect(radio('Cloro', /^Sem escolha/).checked).toBe(true);
  expect(chosenProducts()).toEqual(defaultProducts);
});
