import { render, screen, within } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test } from 'vitest';
import { App } from './app.tsx';
import { catalogue } from './dosing/catalogue.ts';
import { isCatalogueId } from './dosing/dose.ts';
import { defaultProducts, products } from './dosing/products.ts';
import { productsMessages } from './products.messages.ts';
import { chosenProducts, groups, loadChoices, productsOf } from './products.storage.ts';

const key = 'pool-care:products:v1';
const button = (name: string) => screen.getByRole('button', { name });
const saved = () => JSON.parse(localStorage.getItem(key)!) as unknown;

const reducer = 'Baixar o pH e a alcalinidade';
const liquid = /hipoclorito de sódio/;
const traditionalRadio = /HTH Cloro Concentrado Tradicional/;

async function open(settings = 'Configurações', card = 'Meus produtos') {
  const user = userEvent.setup();
  const view = render(<App />);
  await user.click(button(settings));
  await user.click(button(card));
  return { user, view };
}

const question = () => screen.getByRole('heading', { level: 2 });
const asked = (name: string) => screen.findByRole('heading', { level: 2, name });
const options = () =>
  screen
    .queryAllByRole('listitem')
    .map((item) => item.querySelector('button > span, button')!.textContent);
const option = (name: string | RegExp) => screen.getByRole('button', { name });

/** Answers the questions of "Add product" from the screen of added products. */
async function add(user: ReturnType<typeof userEvent.setup>, ...answers: (string | RegExp)[]) {
  await user.click(button('Adicionar produto'));
  for (const answer of answers) await user.click(option(answer));
  await heading('Seus produtos');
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
    [reducer, defaultProducts.phDown],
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

test('adding asks purpose, brand and product, and returns with it in use', async () => {
  const { user } = await open();
  await user.click(button('Adicionar produto'));
  expect(document.activeElement).toBe(question());
  expect(question().textContent).toBe('Para que serve o produto?');
  expect(options()).toHaveLength(groups.length);

  await user.click(option('Cloro'));
  expect(document.activeElement).toBe(question());
  expect(question().textContent).toBe('Qual é a marca?');
  const brands = productsOf('chlorine').flatMap((id) =>
    isCatalogueId(id) ? catalogue[id].brand : [],
  );
  expect(options()).toEqual([...new Set(brands), 'Outra marca']);

  await user.click(option('HTH'));
  expect(document.activeElement).toBe(question());
  expect(question().textContent).toBe('Qual é o produto?');
  await user.click(option(traditionalRadio));
  await heading('Seus produtos');
  expect(names('Cloro')).toEqual(['HTH Cloro Concentrado Tradicional']);
  expect(chosenProducts().chlorine).toBe('PROD-HTH-TRADICIONAL');

  // Another for the same purpose does not change the one in use.
  await add(user, 'Cloro', 'Outra marca', liquid);
  expect(radio('Cloro', traditionalRadio).checked).toBe(true);
  expect(loadChoices().chlorine).toEqual(['PROD-HTH-TRADICIONAL', 'P-LIQ']);

  // Back does not return into the questions.
  window.history.back();
  await heading('Configurações');
});

test('back goes one step at a time, with the phone and with the header', async () => {
  const { user } = await open();
  await user.click(button('Adicionar produto'));
  await user.click(option('Cloro'));
  await user.click(option('HTH'));
  window.history.back();
  await asked('Qual é a marca?');
  expect(document.activeElement).toBe(question());
  await user.click(button('Voltar'));
  await asked('Para que serve o produto?');
  await user.click(button('Voltar'));
  await heading('Seus produtos');
  expect(loadChoices()).toEqual({});
});

test('an empty purpose starts at the brand, and back never returns into the steps', async () => {
  const { user } = await open();
  await user.click(shelf('Cloro').getByRole('button'));
  await asked('Qual é a marca?');
  await user.click(button('Voltar'));
  await heading('Seus produtos');

  await user.click(shelf('Cloro').getByRole('button'));
  await user.click(option('Outra marca'));
  await user.click(option(liquid));
  await heading('Seus produtos');
  expect(names('Cloro')).toEqual([products['P-LIQ'].names['pt-BR']]);
  window.history.back();
  await heading('Configurações');
});

test('what is already added is not offered again', async () => {
  const generic = productsOf('chlorine').filter((id) => !isCatalogueId(id));
  const algaecides = productsOf('algaecide');
  store({ chlorine: [...generic, 'PROD-HTH-TRADICIONAL'], algaecide: algaecides });
  const { user } = await open();
  await user.click(button('Adicionar produto'));
  expect(options()).not.toContain('Algicida');
  await user.click(option('Cloro'));
  expect(options()).not.toContain('Outra marca');
  await user.click(option('HTH'));
  expect(screen.queryByRole('button', { name: traditionalRadio })).toBeNull();
});

test('a brand with nothing left is not offered', async () => {
  store({
    chlorine: productsOf('chlorine').filter(
      (id) => isCatalogueId(id) && catalogue[id].brand === 'HTH',
    ),
  });
  const { user } = await open();
  await user.click(button('Adicionar produto'));
  await user.click(option('Cloro'));
  expect(options()).not.toContain('HTH');
});

test('algaecides and flocculants have no "Other brand"', async () => {
  const { user } = await open();
  for (const name of ['Algicida', 'Floculante']) {
    await user.click(button('Adicionar produto'));
    await user.click(option(name));
    expect(options()).not.toContain('Outra marca');
    await user.click(button('Voltar'));
    await asked('Para que serve o produto?');
    await user.click(button('Voltar'));
    await heading('Seus produtos');
  }
});

test('with every product added there is nothing to ask', async () => {
  store(Object.fromEntries(groups.map((group) => [group, productsOf(group)])));
  const { user } = await open();
  await user.click(button('Adicionar produto'));
  expect(question().textContent).toBe('Você já adicionou todos os produtos.');
  expect(options()).toEqual([]);
});

test('a product is added with the keyboard', async () => {
  const { user } = await open();
  button('Adicionar produto').focus();
  await user.keyboard('{Enter}');
  // Purpose, brand and product: the first answer of each.
  for (let step = 0; step < 3; step++) {
    await user.tab();
    await user.keyboard('{Enter}');
  }
  await heading('Seus produtos');
  expect(loadChoices().chlorine).toHaveLength(1);
});

test('the next plan uses the amounts of an added product', async () => {
  const { user } = await open();
  await add(user, 'Subir a alcalinidade', 'Hidroall', /^Hidroall/);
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
  await open();
  expect(names(reducer)).toEqual([expect.stringMatching(/^HTH Redutor/)]);
});

test('the generic extra strong reducer can still be added', async () => {
  const { user } = await open();
  await add(user, reducer, 'Outra marca', /^Redutor de alcalinidade e pH extra forte/);
  expect(loadChoices().phDown).toEqual(['P-PHDX']);
});

test.each([
  ['chlorine', 'P-CAH', 'Available chlorine: 65%'],
  ['alkalinityUp', 'P-BIC', 'Strength: 100%'],
  ['phDown', 'P-PHDD', 'Strength: at least 50%'],
  ['phDown', 'P-PHDL', 'Strength: not published by the maker'],
  ['hardnessUp', 'P-CAL', 'Strength: about 74%'],
  ['phUp', 'P-BAR', 'Strength: 90–100%'],
  ['chlorine', 'PROD-HIDROALL-PAST5', 'Available chlorine: 85.5%'],
  ['chlorine', 'PROD-HTH-DICLORO', 'Available chlorine: not published by the maker'],
  ['phUp', 'PROD-HTH-PHPO', 'Strength: not published by the maker'],
  ['flocculant', 'PROD-HTH-MAXFLOC', 'Strength: not published by the maker'],
] as const)('%s: %s shows its name and strength, in English too', async (group, id, strength) => {
  localStorage.setItem('pool-care:language:v1', '"en"');
  const { user } = await open('Settings', 'My products');
  await user.click(button('Add product'));
  await user.click(option(productsMessages.en.groups[group]));
  await user.click(option(isCatalogueId(id) ? catalogue[id].brand : 'Other brand'));
  const name = isCatalogueId(id)
    ? `${catalogue[id].brand} ${catalogue[id].name}`
    : products[id].names.en;
  const shown = screen.getByText(name, { selector: 'button > span' });
  expect(shown.parentElement!.querySelector('small')?.textContent).toBe(strength);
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
