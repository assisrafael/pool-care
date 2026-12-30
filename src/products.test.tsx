import { render, screen, within } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test } from 'vitest';
import { App } from './app.tsx';
import { catalogue } from './dosing/catalogue.ts';
import { isCatalogueId } from './dosing/dose.ts';
import { defaultProducts, products } from './dosing/products.ts';
import { chosenProducts, groups, loadChoices, productsOf } from './products.storage.ts';

const key = 'pool-care:products:v1';
const button = (name: string) => screen.getByRole('button', { name });
const row = (name: string) => screen.getByRole('button', { name: new RegExp(`^${name} `) });
const group = (name: string) => within(screen.getByRole('group', { name }));
const box = (groupName: string, name: RegExp) =>
  group(groupName).getByRole<HTMLInputElement>('checkbox', { name });
const openRows = () => screen.queryAllByRole('button', { expanded: true });
const saved = () => JSON.parse(localStorage.getItem(key)!) as unknown;

const reducerRow = 'Baixar o pH e a alcalinidade';
const liquid = /hipoclorito de sódio/;
const traditional = /^HTH Cloro Concentrado Tradicional/;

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

test('every generic type and database product is in exactly one group', () => {
  expect(groups.flatMap(productsOf).sort()).toEqual(
    [...Object.keys(products), ...Object.keys(catalogue)].sort(),
  );
  expect(chosenProducts({})).toEqual(defaultProducts);
});

test('algaecides and flocculants are groups with no generic type', () => {
  for (const guide of ['algaecide', 'flocculant'] as const) {
    const ids = productsOf(guide);
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) expect(isCatalogueId(id) && catalogue[id].type).toBe(guide);
  }
});

test('on opening every group is closed and shows what it uses', async () => {
  await open();
  expect(openRows()).toEqual([]);
  expect(screen.queryAllByRole('checkbox')).toEqual([]);
  expect(screen.getAllByRole('button', { expanded: false })).toHaveLength(groups.length);
  expect(row('Cloro').textContent).toContain(`Padrão: ${products['P-CAH'].names['pt-BR']}`);
  expect(row('Algicida').textContent).toContain('Nenhum marcado');
  expect(row('Floculante').textContent).toContain('Nenhum marcado');
});

test('only one group is open at a time, and tapping the open row closes it', async () => {
  const { user } = await open();
  await user.click(row('Cloro'));
  expect(openRows()).toEqual([row('Cloro')]);
  expect(group('Cloro').getAllByRole('checkbox')).toHaveLength(productsOf('chlorine').length);

  await user.click(row('Subir o pH'));
  expect(openRows()).toEqual([row('Subir o pH')]);
  expect(screen.queryByRole('group', { name: 'Cloro' })).toBeNull();

  await user.click(row('Subir o pH'));
  expect(openRows()).toEqual([]);
  expect(screen.queryAllByRole('checkbox')).toEqual([]);
});

test('a row opens and options are ticked with the keyboard', async () => {
  const { user } = await open();
  row('Cloro').focus();
  await user.keyboard('{Enter}');
  expect(openRows()).toEqual([row('Cloro')]);
  await user.tab();
  await user.keyboard(' ');
  await user.tab();
  await user.keyboard(' ');
  expect(loadChoices().chlorine).toEqual(productsOf('chlorine').slice(0, 2));
  row('Cloro').focus();
  await user.keyboard(' ');
  expect(openRows()).toEqual([]);
});

test('several ticks are kept after reopening, and the first ticked is used', async () => {
  const first = await open();
  await first.user.click(row('Cloro'));
  await first.user.click(box('Cloro', liquid));
  await first.user.click(box('Cloro', traditional));
  expect(row('Cloro').textContent).toContain(`${products['P-LIQ'].names['pt-BR']} e mais 1`);
  await first.user.click(row(reducerRow));
  await first.user.click(box(reducerRow, /^Montreal Super Redutor/));
  await first.user.click(row('Algicida'));
  await first.user.click(box('Algicida', /^HTH Algicida Choque/));
  first.view.unmount();

  const { user } = await open();
  expect(row('Algicida').textContent).toContain('HTH Algicida Choque');
  await user.click(row('Cloro'));
  expect(box('Cloro', liquid).checked).toBe(true);
  expect(box('Cloro', traditional).checked).toBe(true);
  // The algaecide does not enter the plan.
  expect(chosenProducts()).toEqual({
    ...defaultProducts,
    chlorine: 'P-LIQ',
    phDown: 'PROD-MONTREAL-REDUTOR',
    alkalinityDown: 'PROD-MONTREAL-REDUTOR',
  });

  await user.click(box('Cloro', liquid));
  expect(chosenProducts().chlorine).toBe('PROD-HTH-TRADICIONAL');
  await user.click(box('Cloro', traditional));
  expect(chosenProducts().chlorine).toBe('P-CAH');
  expect(row('Cloro').textContent).toContain('Padrão:');
  expect(saved()).not.toHaveProperty('chlorine');
  await user.click(button('Voltar'));
  expect(screen.getByRole('heading', { level: 1, name: 'Configurações' })).toBeTruthy();
});

test('the next plan uses the amounts of a ticked product', async () => {
  const { user } = await open();
  await user.click(row('Subir a alcalinidade'));
  await user.click(box('Subir a alcalinidade', /^Hidroall/));
  await user.click(button('Voltar'));
  await user.click(button('Voltar'));
  await user.click(button('Testar a água'));
  // Free chlorine and pH as they start, then alkalinity 80 lowered to 70.
  await user.click(button('Continuar'));
  await user.click(button('Continuar'));
  const alkalinity = screen.getByRole('textbox');
  await user.clear(alkalinity);
  await user.type(alkalinity, '70');
  await user.click(button('Continuar'));
  await user.click(button('Ver o plano'));
  // 20 g/m³ per 10 ppm on the label, 30 m³ and 30 ppm to the aim: 1,8 kg, not 1,53 kg.
  expect(screen.getByText('1,80 kg')).toBeTruthy();
});

test.each([
  ['chlorine', 'P-LIQ', ['P-LIQ']],
  ['phUp', 'PROD-HTH-PHPO', ['PROD-HTH-PHPO']],
  ['phDown', 'P-PHDD', ['P-PHDD']],
  ['phDown', 'P-PHDX', ['PROD-HTH-REDUTOR']],
])('a %s choice saved before, %s, is still ticked', async (name, value, ids) => {
  localStorage.setItem(key, JSON.stringify({ [name]: value }));
  expect(loadChoices()).toEqual({ [name]: ids });
});

test('a saved extra strong reducer type shows as the HTH product', async () => {
  localStorage.setItem(key, '{"phDown":"P-PHDX"}');
  const { user } = await open();
  await user.click(row(reducerRow));
  expect(box(reducerRow, /^HTH Redutor/).checked).toBe(true);
  expect(box(reducerRow, /^Redutor de alcalinidade e pH extra forte/).checked).toBe(false);
});

test('the generic extra strong reducer can still be ticked', async () => {
  const first = await open();
  await first.user.click(row(reducerRow));
  await first.user.click(box(reducerRow, /^Redutor de alcalinidade e pH extra forte/));
  expect(loadChoices().phDown).toEqual(['P-PHDX']);
});

test.each([
  ['P-CAH', 'Available chlorine: 65%'],
  ['P-BAR', 'Strength: 90–100%'],
  ['P-PHDD', 'Strength: at least 50%'],
  ['P-PHDL', 'Strength: not published by the maker'],
  ['P-CAL', 'Strength: about 74%'],
  ['PROD-HIDROALL-PAST5', 'Available chlorine: 85.5%'],
  ['PROD-HTH-DICLORO', 'Available chlorine: not published by the maker'],
  ['PROD-HTH-PHPO', 'Strength: not published by the maker'],
  ['PROD-HTH-MAXFLOC', 'Strength: not published by the maker'],
] as const)('%s shows its name and strength, in English too', async (id, strength) => {
  localStorage.setItem('pool-care:language:v1', '"en"');
  await open('Settings', 'My products');
  const name = isCatalogueId(id)
    ? `${catalogue[id].brand} ${catalogue[id].name}`
    : products[id].names.en;
  const option = screen.getByText(name, { selector: 'label > span > span' });
  expect(option.parentElement!.querySelector('small')?.textContent).toBe(strength);
});

test.each([
  '{"chlorine":"P-GONE"}',
  '{"chlorine":"P-BAR"}',
  '{"chlorine":7}',
  '{"chlorine":["P-GONE","PROD-HTH-PHPO",7]}',
  '"P-LIQ"',
  'null',
  'not json',
])('saved choice %s falls back to the default', async (value) => {
  localStorage.setItem(key, value);
  await open();
  expect(row('Cloro').textContent).toContain('Padrão:');
  expect(chosenProducts()).toEqual(defaultProducts);
});
