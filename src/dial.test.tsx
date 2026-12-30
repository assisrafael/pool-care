import { render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { useState } from 'preact/hooks';
import { expect, test, vi } from 'vitest';
import { dialMessages } from './dial.messages.ts';
import { Dial, dialReadings, type DialReading } from './dial.tsx';
import { LanguageProvider, useLanguage, useMessages } from './i18n.tsx';

const changed = vi.fn();

function SwitchLanguage() {
  const { setLanguage } = useLanguage();
  return (
    <button type="button" onClick={() => setLanguage('en')}>
      English
    </button>
  );
}

function Parent({ reading, initial }: { reading: DialReading; initial: number }) {
  const [value, setValue] = useState(initial);
  const name = useMessages(dialMessages).names[reading];
  return (
    <>
      <h2 id="name">{name}</h2>
      <Dial
        reading={reading}
        nameId="name"
        value={value}
        onChange={(next) => {
          changed(next);
          setValue(next);
        }}
      />
    </>
  );
}

function open(reading: DialReading, initial = dialReadings[reading].start) {
  changed.mockClear();
  const user = userEvent.setup();
  render(
    <LanguageProvider>
      <SwitchLanguage />
      <Parent reading={reading} initial={initial} />
    </LanguageProvider>,
  );
  return user;
}

const input = () => screen.getByRole<HTMLInputElement>('textbox');
const minus = () => screen.getByRole('button', { name: /^(Diminuir|Decrease)/ });
const plus = () => screen.getByRole('button', { name: /^(Aumentar|Increase)/ });
const status = () => document.querySelector('.dial-status')!.textContent;
const knob = () => {
  const circle = document.querySelector('.dial-knob');
  return circle && [Number(circle.getAttribute('cx')), Number(circle.getAttribute('cy'))];
};

async function type(user: ReturnType<typeof userEvent.setup>, text: string) {
  await user.clear(input());
  if (text) await user.type(input(), text);
}

test.each([
  ['freeChlorine', '2', '2,5', '1,5'],
  ['ph', '7,4', '7,5', '7,3'],
  ['alkalinity', '100', '110', '90'],
] as const)('%s steps up and down from its starting value', async (reading, start, up, down) => {
  const user = open(reading);
  expect(input().value).toBe(start);
  await user.click(plus());
  expect(input().value).toBe(up);
  await user.click(minus());
  await user.click(minus());
  expect(input().value).toBe(down);
});

test('stepping pH shows no float error', async () => {
  const user = open('ph');
  for (let i = 0; i < 3; i++) await user.click(plus());
  expect(changed).toHaveBeenLastCalledWith(7.7);
});

test.each(['freeChlorine', 'ph', 'alkalinity'] as const)('%s never goes below zero', async (id) => {
  const user = open(id, dialReadings[id].step / 2);
  await user.click(minus());
  await user.click(minus());
  expect(changed).toHaveBeenLastCalledWith(0);
  expect(input().value).toBe('0');
});

test('pH never goes above 14', async () => {
  const user = open('ph', 13.95);
  await user.click(plus());
  await user.click(plus());
  expect(changed).toHaveBeenLastCalledWith(14);
});

test.each([
  ['7,45', 7.45],
  ['7.45', 7.45],
])('a typed %s is accepted', async (text, value) => {
  const user = open('ph');
  // Tapping selects the value, so typing replaces it.
  await user.click(input());
  await user.keyboard(text);
  expect(input().inputMode).toBe('decimal');
  expect(changed).toHaveBeenLastCalledWith(value);
  await user.tab();
  expect(input().value).toBe('7,45');
});

test.each([
  ['freeChlorine', '0,9', 'baixo'],
  ['freeChlorine', '1', 'na faixa'],
  ['freeChlorine', '3', 'na faixa'],
  ['freeChlorine', '3,1', 'alto'],
  ['ph', '7,1', 'baixo'],
  ['ph', '7,2', 'na faixa'],
  ['ph', '7,6', 'na faixa'],
  ['ph', '7,7', 'alto'],
  ['alkalinity', '79', 'baixo'],
  ['alkalinity', '80', 'na faixa'],
  ['alkalinity', '120', 'na faixa'],
  ['alkalinity', '121', 'alto'],
] as const)('%s %s reads "%s"', async (reading, text, expected) => {
  const user = open(reading);
  await type(user, text);
  expect(status()).toBe(expected);
});

test('a limit reached by stepping reads in range', async () => {
  const user = open('ph');
  await user.click(plus());
  await user.click(plus());
  expect(status()).toBe('na faixa');
});

test('beyond the scale the knob stays at the end and the number is the real one', async () => {
  const user = open('freeChlorine');
  await type(user, '5');
  const end = knob();
  await type(user, '25');
  expect(knob()).toEqual(end);
  expect(input().value).toBe('25');
  expect(status()).toBe('alto');
  await type(user, '0');
  expect(knob()![0]).toBeLessThan(100);
  expect(end![0]).toBeGreaterThan(100);
});

test.each([
  ['ph', '15', 'O pH vai de 0 a 14.'],
  ['ph', 'abc', 'Digite um número, zero ou maior.'],
  ['alkalinity', '-10', 'Digite um número, zero ou maior.'],
  ['freeChlorine', '', 'Digite um valor.'],
] as const)('%s "%s" is reported and left as typed', async (reading, text, message) => {
  const user = open(reading);
  await type(user, text);
  await user.tab();
  expect(screen.getByRole('alert').textContent).toBe(message);
  expect(input().value).toBe(text);
  expect(input().getAttribute('aria-invalid')).toBe('true');
  expect(changed).toHaveBeenLastCalledWith(Number.NaN);
  expect(status()).toBe('');
  expect(knob()).toBeNull();
});

test('a button after an impossible value brings back the starting value', async () => {
  const user = open('ph');
  await type(user, '15');
  await user.click(plus());
  expect(input().value).toBe('7,4');
  expect(screen.queryByRole('alert')).toBeNull();
});

test.each([
  ['freeChlorine', 'Cloro livre: 2,5 ppm, na faixa'],
  ['alkalinity', 'Alcalinidade total: 110 ppm, na faixa'],
] as const)('a button press on %s is announced with the unit', async (reading, announced) => {
  const user = open(reading);
  await user.click(plus());
  expect(screen.getByRole('status').textContent).toBe(announced);
});

test('a screen reader gets the name, value and status', async () => {
  const user = open('ph');
  const field = screen.getByRole<HTMLInputElement>('textbox', { name: 'pH' });
  expect(screen.getByRole('group', { name: 'pH' })).toBeTruthy();
  expect(field.value).toBe('7,4');
  const description = () => document.getElementById(field.getAttribute('aria-describedby')!)!;
  expect(description().textContent).toBe('na faixa');
  // A button press is announced, as focus stays on the button.
  await user.click(plus());
  await user.click(plus());
  await user.click(plus());
  expect(screen.getByRole('status').textContent).toBe('pH: 7,7, alto');
});

test.each([
  ['freeChlorine', 'Cloro livre ppm', ['ppm', 'na faixa']],
  ['ph', 'pH', ['na faixa']],
  ['alkalinity', 'Alcalinidade total ppm', ['ppm', 'na faixa']],
] as const)('inside the %s dial there is no name', (reading, name, shown) => {
  open(reading);
  expect(screen.getByRole('textbox', { name })).toBe(input());
  const centre = [...document.querySelector('.dial-centre')!.children];
  expect(centre.map((item) => item.textContent)).toEqual(['', ...shown]);
});

test('the buttons work from the keyboard', async () => {
  const user = open('alkalinity');
  await user.tab();
  await user.tab();
  await user.tab();
  expect(document.activeElement).toBe(minus());
  await user.keyboard('{Enter}');
  expect(input().value).toBe('90');
});

test('switching language keeps the value and what was typed', async () => {
  const user = open('ph');
  await type(user, '15,5');
  await user.click(screen.getByRole('button', { name: 'English' }));
  expect(input().value).toBe('15.5');
  expect(screen.getByRole('alert').textContent).toBe('pH goes from 0 to 14.');
  await type(user, '7.8');
  expect(screen.getByRole('textbox', { name: 'pH' })).toBeTruthy();
  expect(status()).toBe('high');
  expect(screen.getByText('Ideal: 7.2 to 7.6')).toBeTruthy();
  expect(plus().getAttribute('aria-label')).toBe('Increase pH');
});

const warning = () => document.querySelector('.check-value')!.textContent;
const warningText = 'Confira este valor: está fora do comum.';

test.each([
  ['freeChlorine', '20', '20,1'],
  ['ph', '6,4', '6,39'],
  ['ph', '8,4', '8,41'],
  ['alkalinity', '300', '301'],
] as const)('%s warns beyond %s, not on it', async (reading, limit, beyond) => {
  const user = open(reading);
  await type(user, limit);
  expect(warning()).toBe('');
  await type(user, beyond);
  expect(warning()).toBe(warningText);
  expect(input().getAttribute('aria-invalid')).toBeNull();
  const described = input().getAttribute('aria-describedby')!.split(' ');
  expect(document.getElementById(described[1]!)!.textContent).toBe(warningText);
  await type(user, limit);
  expect(warning()).toBe('');
});

test.each([
  ['freeChlorine', 20, plus, minus],
  ['ph', 6.4, minus, plus],
  ['ph', 8.4, plus, minus],
  ['alkalinity', 300, plus, minus],
] as const)('%s warns when stepped past %s and not back on it', async (id, limit, past, back) => {
  const user = open(id, limit);
  expect(warning()).toBe('');
  await user.click(past());
  expect(warning()).toBe(warningText);
  await user.click(back());
  expect(warning()).toBe('');
});

test.each([
  ['ph', '15'],
  ['alkalinity', '-10'],
  ['freeChlorine', ''],
] as const)('an impossible %s "%s" has its error and no warning', async (reading, text) => {
  const user = open(reading);
  await type(user, text);
  expect(screen.getByRole('alert')).toBeTruthy();
  expect(warning()).toBe('');
});

test('the warning is in English too', async () => {
  const user = open('ph', 9);
  await user.click(screen.getByRole('button', { name: 'English' }));
  expect(warning()).toBe('Check this value: it is unusual.');
});
