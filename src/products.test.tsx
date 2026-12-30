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
const traditionalRadio = /HTH Cloro Concentrado Tradicional/;

async function open(settings = 'Configurações', card = 'Meus produtos') {
  const user = userEvent.setup();
  const view = render(<App />);
  await user.click(button(settings));
  await user.click(button(card));
  return { user, view };
}

/** Opens the list of products to tick, from the screen of added products. */
async function openList(
  settings = 'Configurações',
  card = 'Meus produtos',
  add = 'Adicionar produto',
) {
  const opened = await open(settings, card);
  await opened.user.click(button(add));
  return opened;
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

const shelf = (name: string) => within(screen.getByRole('region', { name }));
const names = (groupName: string) =>
  shelf(groupName)
    .queryAllByRole('listitem')
    .map(
      (item) => item.querySelector('label > span > span, span.shelf-product > span')!.textContent,
    );
const radio = (groupName: string, name: RegExp) =>
  shelf(groupName).getByRole<HTMLInputElement>('radio', { name });
const heading = (name: string) => screen.findByRole('heading', { level: 1, name });
const store = (value: unknown) => localStorage.setItem(key, JSON.stringify(value));

test('with nothing added each purpose shows its default and no product is listed', async () => {
  await open();
  expect(screen.queryAllByRole('listitem')).toEqual([]);
  expect(screen.queryAllByRole('checkbox')).toEqual([]);
  expect(screen.queryAllByRole('radio')).toEqual([]);
  for (const [name, id] of [
    ['Cloro', 'P-CAH'],
    [reducerRow, defaultProducts.phDown],
  ] as const) {
    expect(shelf(name).getByRole('button').textContent).toContain(
      `Padrão: ${products[id].names['pt-BR']}`,
    );
  }
  expect(shelf('Água verde').getByText('Nenhum algicida ou floculante adicionado.')).toBeTruthy();
});

test('saved ticks are listed in a fixed order, and tapping another puts it in use', async () => {
  store({ chlorine: ['PROD-HTH-TRADICIONAL', 'P-LIQ'], algaecide: productsOf('algaecide') });
  const { user } = await open();
  const order = [products['P-LIQ'].names['pt-BR'], 'HTH Cloro Concentrado Tradicional'];
  expect(names('Cloro')).toEqual(order);
  expect(radio('Cloro', traditionalRadio).checked).toBe(true);
  expect(radio('Cloro', traditionalRadio).closest('label')!.textContent).toContain('Em uso');
  expect(chosenProducts().chlorine).toBe('PROD-HTH-TRADICIONAL');
  expect(shelf('Água verde').queryAllByRole('radio')).toEqual([]);
  expect(shelf('Água verde').getAllByRole('listitem')).toHaveLength(productsOf('algaecide').length);

  await user.click(radio('Cloro', liquid));
  expect(names('Cloro')).toEqual(order);
  expect(radio('Cloro', liquid).checked).toBe(true);
  expect(radio('Cloro', liquid).closest('label')!.textContent).toContain('Em uso');
  expect(chosenProducts().chlorine).toBe('P-LIQ');
});

test('removing the one in use puts another in use, and undo brings it back', async () => {
  const ids = ['P-CAH', 'PROD-HTH-TRADICIONAL', 'P-LIQ'];
  store({ chlorine: ids });
  const { user } = await open();
  const remove = `Remover ${products['P-CAH'].names['pt-BR']}`;
  await user.click(button(remove));
  expect(loadChoices().chlorine).toEqual(ids.slice(1));
  expect(document.activeElement).toBe(button('Desfazer'));
  await user.keyboard('{Enter}');
  expect(loadChoices().chlorine).toEqual(ids);
  expect(document.activeElement).toBe(button(remove));
  expect(screen.queryByRole('button', { name: 'Desfazer' })).toBeNull();
});

test('undo of one not in use keeps the one picked since', async () => {
  store({ chlorine: ['P-CAH', 'PROD-HTH-TRADICIONAL', 'P-LIQ'] });
  const { user } = await open();
  await user.click(button(`Remover ${products['P-LIQ'].names['pt-BR']}`));
  await user.click(radio('Cloro', traditionalRadio));
  await user.click(button('Desfazer'));
  expect(loadChoices().chlorine).toEqual(['PROD-HTH-TRADICIONAL', 'P-CAH', 'P-LIQ']);
});

test('only the last removal can be undone, and leaving the screen ends the offer', async () => {
  store({ chlorine: ['P-LIQ'], algaecide: productsOf('algaecide').slice(0, 1) });
  const { user } = await open();
  await user.click(button(`Remover ${products['P-LIQ'].names['pt-BR']}`));
  expect(shelf('Cloro').getByRole('button', { name: /^Padrão:/ })).toBeTruthy();
  expect(saved()).not.toHaveProperty('chlorine');
  await user.click(shelf('Água verde').getByRole('button', { name: /^Remover / }));
  expect(screen.getAllByRole('button', { name: 'Desfazer' })).toHaveLength(1);
  expect(shelf('Água verde').getByRole('button', { name: 'Desfazer' })).toBeTruthy();

  await user.click(button('Adicionar produto'));
  await user.click(button('Voltar'));
  await heading('Seus produtos');
  expect(screen.queryByRole('button', { name: 'Desfazer' })).toBeNull();
});

test('an empty purpose opens its group to add from, and back returns, then to settings', async () => {
  const { user } = await open();
  await user.click(shelf('Cloro').getByRole('button'));
  await heading('Adicionar produto');
  expect(openRows()).toEqual([row('Cloro')]);
  expect(document.activeElement).toBe(row('Cloro'));
  await user.click(box('Cloro', liquid));
  // The phone's back button.
  window.history.back();
  await heading('Seus produtos');
  expect(names('Cloro')).toEqual([products['P-LIQ'].names['pt-BR']]);
  expect(shelf('Cloro').queryByRole('radio')).toBeNull();

  await user.click(button('Adicionar produto'));
  expect(openRows()).toEqual([]);
  await user.click(row('Cloro'));
  await user.click(box('Cloro', traditional));
  window.history.back();
  await heading('Seus produtos');
  expect(radio('Cloro', liquid).checked).toBe(true);
  window.history.back();
  await heading('Configurações');
});

test('on opening every group is closed and shows what it uses', async () => {
  await openList();
  expect(openRows()).toEqual([]);
  expect(screen.queryAllByRole('checkbox')).toEqual([]);
  expect(screen.getAllByRole('button', { expanded: false })).toHaveLength(groups.length);
  expect(row('Cloro').textContent).toContain(`Padrão: ${products['P-CAH'].names['pt-BR']}`);
  expect(row('Algicida').textContent).toContain('Nenhum marcado');
  expect(row('Floculante').textContent).toContain('Nenhum marcado');
});

test('only one group is open at a time, and tapping the open row closes it', async () => {
  const { user } = await openList();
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
  const { user } = await openList();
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
  const first = await openList();
  await first.user.click(row('Cloro'));
  await first.user.click(box('Cloro', liquid));
  await first.user.click(box('Cloro', traditional));
  expect(row('Cloro').textContent).toContain(`${products['P-LIQ'].names['pt-BR']} e mais 1`);
  await first.user.click(row(reducerRow));
  await first.user.click(box(reducerRow, /^Montreal Super Redutor/));
  await first.user.click(row('Algicida'));
  await first.user.click(box('Algicida', /^HTH Algicida Choque/));
  first.view.unmount();

  const { user } = await openList();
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
  await screen.findByRole('heading', { level: 1, name: 'Seus produtos' });
  await user.click(button('Voltar'));
  expect(await screen.findByRole('heading', { level: 1, name: 'Configurações' })).toBeTruthy();
});

test('the next plan uses the amounts of a ticked product', async () => {
  const { user } = await openList();
  await user.click(row('Subir a alcalinidade'));
  await user.click(box('Subir a alcalinidade', /^Hidroall/));
  await user.click(button('Voltar'));
  await screen.findByRole('heading', { level: 1, name: 'Seus produtos' });
  await user.click(button('Voltar'));
  await screen.findByRole('heading', { level: 1, name: 'Configurações' });
  await user.click(button('Voltar'));
  await user.click(await screen.findByRole('button', { name: 'Testar a água' }));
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
  const { user } = await openList();
  await user.click(row(reducerRow));
  expect(box(reducerRow, /^HTH Redutor/).checked).toBe(true);
  expect(box(reducerRow, /^Redutor de alcalinidade e pH extra forte/).checked).toBe(false);
});

test('the generic extra strong reducer can still be ticked', async () => {
  const first = await openList();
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
  await openList('Settings', 'My products', 'Add product');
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
  expect(shelf('Cloro').getByRole('button').textContent).toContain('Padrão:');
  expect(chosenProducts()).toEqual(defaultProducts);
});
