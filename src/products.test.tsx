import { render, screen, within } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test } from 'vitest';
import { App } from './app.tsx';
import { defaultProducts, products, type ProductId } from './dosing/products.ts';
import { chosenProducts, groups, productsOf } from './products.storage.ts';

const key = 'pool-care:products:v1';
const button = (name: string) => screen.getByRole('button', { name });
const row = (name: string) => screen.getByRole('button', { name: new RegExp(`^${name} `) });
const group = (name: string) => within(screen.getByRole('group', { name }));
const radio = (groupName: string, name: RegExp) =>
  group(groupName).getByRole<HTMLInputElement>('radio', { name });
const openRows = () => screen.queryAllByRole('button', { expanded: true });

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

test('on opening every group is closed and shows the default it uses', async () => {
  await open();
  expect(openRows()).toEqual([]);
  expect(screen.queryAllByRole('radio')).toEqual([]);
  expect(screen.getAllByRole('button', { expanded: false })).toHaveLength(groups.length);
  expect(row('Cloro').textContent).toContain(`Padrão: ${products['P-CAH'].names['pt-BR']}`);
});

test('only one group is open at a time, and tapping the open row closes it', async () => {
  const { user } = await open();
  await user.click(row('Cloro'));
  expect(openRows()).toEqual([row('Cloro')]);
  expect(radio('Cloro', /^Padrão:/).checked).toBe(true);

  await user.click(row('Subir o pH'));
  expect(openRows()).toEqual([row('Subir o pH')]);
  expect(screen.queryByRole('group', { name: 'Cloro' })).toBeNull();

  await user.click(row('Subir o pH'));
  expect(openRows()).toEqual([]);
  expect(screen.queryAllByRole('radio')).toEqual([]);
});

test('a row opens and an option is picked with the keyboard', async () => {
  const { user } = await open();
  row('Cloro').focus();
  await user.keyboard('{Enter}');
  expect(openRows()).toEqual([row('Cloro')]);
  await user.tab();
  expect(document.activeElement).toBe(radio('Cloro', /^Padrão:/));
  await user.keyboard('{ArrowDown}');
  const picked = document.activeElement as HTMLInputElement;
  expect(picked.checked).toBe(true);
  expect(chosenProducts().chlorine).toBe(productsOf('chlorine')[0]);
  row('Cloro').focus();
  await user.keyboard(' ');
  expect(openRows()).toEqual([]);
});

test('a choice shows in its row, is still there after reopening, and can be undone', async () => {
  const first = await open();
  await first.user.click(row('Cloro'));
  await first.user.click(radio('Cloro', /hipoclorito de sódio/));
  expect(row('Cloro').textContent).toContain(products['P-LIQ'].names['pt-BR']);
  await first.user.click(row('Baixar o pH e a alcalinidade'));
  await first.user.click(radio('Baixar o pH e a alcalinidade', /extra forte/));
  first.view.unmount();

  const { user } = await open();
  expect(openRows()).toEqual([]);
  expect(row('Cloro').textContent).toContain(products['P-LIQ'].names['pt-BR']);
  expect(row('Cloro').textContent).not.toContain('Padrão:');
  await user.click(row('Cloro'));
  expect(radio('Cloro', /hipoclorito de sódio/).checked).toBe(true);
  expect(chosenProducts()).toEqual({
    ...defaultProducts,
    chlorine: 'P-LIQ',
    phDown: 'P-PHDX',
    alkalinityDown: 'P-PHDX',
  });

  await user.click(radio('Cloro', /^Padrão:/));
  expect(chosenProducts().chlorine).toBe('P-CAH');
  expect(row('Cloro').textContent).toContain('Padrão:');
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
  const option = screen.getByText(products[id].names.en, { selector: 'label > span' });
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
  const { user } = await open();
  await user.click(row('Cloro'));
  expect(radio('Cloro', /^Padrão:/).checked).toBe(true);
  expect(chosenProducts()).toEqual(defaultProducts);
});
