import { render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { App } from './app.tsx';

const stored = () => localStorage.getItem('pool-care:pool:v1');
const button = (name: string) => screen.getByRole('button', { name });
const field = (name: string) => screen.getByLabelText<HTMLInputElement>(name);
const fieldNames = () =>
  screen.queryAllByRole<HTMLInputElement>('textbox').map((input) => input.labels?.[0]?.textContent);
const volume = () => document.querySelector('.volume')?.textContent;
async function editPool(user: ReturnType<typeof userEvent.setup>) {
  await user.click(button('Configurações'));
  await user.click(screen.getByRole('button', { name: /^Minha piscina/ }));
}
const home = () => document.querySelector('.pool-line')?.textContent;

const length = 'Comprimento (m)';
const width = 'Largura (m)';
const diameter = 'Diâmetro (m)';
const shallow = 'Profundidade da água na parte rasa (m)';
const deep = 'Profundidade da água na parte funda (m)';
const litres = 'Volume (litros)';

async function fill(values: Record<string, string>) {
  const user = userEvent.setup();
  for (const [name, value] of Object.entries(values)) {
    await user.clear(field(name));
    await user.type(field(name), value);
  }
  return user;
}

test('with no pool saved the app opens on the pool screen, with nothing to cancel', () => {
  render(<App />);
  expect(screen.getByRole('heading', { level: 2, name: 'Sua piscina' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Voltar' })).toBeNull();
});

test.each([
  ['Retangular', [length, width, shallow, deep]],
  ['Redonda', [diameter, shallow, deep]],
  ['Oval', [length, width, shallow, deep]],
  ['Sei o volume em litros', [litres]],
])('%s shows only its fields', async (shape, expected) => {
  render(<App />);
  await userEvent.setup().click(screen.getByRole('radio', { name: shape }));
  expect(fieldNames()).toEqual(expected);
});

test('the volume shows before saving, and pool and volume survive reopening', async () => {
  const first = render(<App />);
  const user = await fill({ [length]: '8', [width]: '4', [shallow]: '1,2', [deep]: '1,8' });
  expect(volume()).toBe('Volume: 48,0 m³ (48.000 litros)');
  expect(stored()).toBeNull();
  await user.click(button('Salvar'));
  first.unmount();

  render(<App />);
  expect(home()).toBe('Minha piscina: 48,0 m³ · Retangular');
});

test('the saved pool can be edited, and going back keeps it', async () => {
  localStorage.setItem(
    'pool-care:pool:v1',
    JSON.stringify({ shape: 'round', diameter: 4.1, shallow: 1.125, deep: 1.125 }),
  );
  const before = stored();
  render(<App />);
  const user = userEvent.setup();
  await editPool(user);
  expect(field(diameter).value).toBe('4,1');
  expect(field(shallow).value).toBe('1,125');
  await fill({ [diameter]: '5' });
  await user.click(button('Voltar'));
  expect(stored()).toBe(before);
  await user.click(button('Voltar'));

  await editPool(user);
  await user.click(screen.getByRole('radio', { name: 'Sei o volume em litros' }));
  await fill({ [litres]: '30.000' });
  await user.click(button('Salvar'));
  expect(JSON.parse(stored()!)).toEqual({ shape: 'litres', litres: 30000 });
  await user.click(button('Voltar'));
  expect(home()).toBe('Minha piscina: 30,0 m³');
});

test.each([
  [{ shape: 'round', diameter: 4, shallow: 1, deep: 2 }, '18,8 m³ · Redonda'],
  [{ shape: 'oval', length: 8, width: 4, shallow: 1, deep: 2 }, '37,7 m³ · Oval'],
  [{ shape: 'litres', litres: 12345 }, '12,3 m³'],
])('home shows the volume of the saved pool %o', (pool, expected) => {
  localStorage.setItem('pool-care:pool:v1', JSON.stringify(pool));
  render(<App />);
  expect(home()).toBe(`Minha piscina: ${expected}`);
});

test.each(['', '0', '-1', 'abc'])(
  '"%s" shows a message by the field and is not saved',
  async (bad) => {
    render(<App />);
    const user = await fill({ [width]: '4', [shallow]: '1', [deep]: '2' });
    if (bad) await fill({ [length]: bad });
    await user.click(button('Salvar'));

    const message = bad ? 'Digite um número maior que zero.' : 'Preencha este campo.';
    const input = field(length);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(document.getElementById(input.getAttribute('aria-describedby')!)?.textContent).toBe(
      message,
    );
    expect(field(width).getAttribute('aria-invalid')).toBeNull();
    expect(document.activeElement).toBe(input);
    expect(stored()).toBeNull();
  },
);

test('a deep end shallower than the shallow end is not saved', async () => {
  render(<App />);
  const user = await fill({ [length]: '8', [width]: '4', [shallow]: '2', [deep]: '1' });
  await user.click(button('Salvar'));
  expect(screen.getByText('Não pode ser menor que a profundidade da parte rasa.')).toBeTruthy();
  expect(stored()).toBeNull();
});

test('typed numbers keep their meaning when the language changes', async () => {
  render(<App />);
  const user = userEvent.setup();
  await user.click(screen.getByRole('radio', { name: 'Sei o volume em litros' }));
  await fill({ [litres]: '30.000' });
  await user.click(button('Configurações'));
  await user.click(button('English'));
  await user.click(button('Back'));
  expect(field('Volume (litres)').value).toBe('30000');
  expect(volume()).toBe('Volume: 30.0 m³ (30,000 litres)');
});

test.each(['{"shape":"round"}', '{"shape":"litres","litres":0}', '{"shape":"square"}', 'null'])(
  'saved data %s is ignored',
  (saved) => {
    localStorage.setItem('pool-care:pool:v1', saved);
    render(<App />);
    expect(screen.getByRole('button', { name: 'Salvar' })).toBeTruthy();
  },
);

const indoorBox = (name = 'Piscina coberta') =>
  screen.getByRole<HTMLInputElement>('checkbox', { name });

test.each(['Retangular', 'Redonda', 'Oval', 'Sei o volume em litros'])(
  '%s has the indoor box, unticked',
  async (shape) => {
    render(<App />);
    await userEvent.setup().click(screen.getByRole('radio', { name: shape }));
    expect(indoorBox().checked).toBe(false);
  },
);

test('a ticked indoor box is saved, survives reopening and can be unticked', async () => {
  const first = render(<App />);
  const user = userEvent.setup();
  await user.click(screen.getByRole('radio', { name: 'Sei o volume em litros' }));
  await fill({ [litres]: '30.000' });
  await user.click(indoorBox());
  await user.click(button('Salvar'));
  expect(JSON.parse(stored()!)).toEqual({ shape: 'litres', litres: 30000, indoor: true });
  first.unmount();

  render(<App />);
  await editPool(user);
  expect(indoorBox().checked).toBe(true);
  await user.click(indoorBox());
  await user.click(button('Salvar'));
  expect(JSON.parse(stored()!)).toEqual({ shape: 'litres', litres: 30000 });
});

test('a pool saved without the flag opens with the box unticked', async () => {
  localStorage.setItem('pool-care:pool:v1', JSON.stringify({ shape: 'litres', litres: 30000 }));
  const before = stored();
  render(<App />);
  await editPool(userEvent.setup());
  expect(indoorBox().checked).toBe(false);
  expect(stored()).toBe(before);
});

test('on first use the ticked box is kept across settings, in either language', async () => {
  render(<App />);
  const user = userEvent.setup();
  await user.click(indoorBox());
  await user.click(button('Configurações'));
  await user.click(button('English'));
  await user.click(button('Back'));
  expect(indoorBox('Indoor pool').checked).toBe(true);
});
