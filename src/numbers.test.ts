import { expect, test } from 'vitest';
import { formatNumber, parseNumber } from './numbers.ts';

test.each(['pt-BR', 'en'] as const)('%s takes a comma or a dot as the decimal mark', (language) => {
  expect(parseNumber('7,4', language)).toBe(7.4);
  expect(parseNumber('7.4', language)).toBe(7.4);
  expect(parseNumber(' ,5 ', language)).toBe(0.5);
  expect(parseNumber('7.', language)).toBe(7);
  expect(parseNumber('30000', language)).toBe(30000);
});

test('the thousands separator of the language is read as such', () => {
  expect(parseNumber('30.000', 'pt-BR')).toBe(30000);
  expect(parseNumber('1.234.567,5', 'pt-BR')).toBe(1234567.5);
  expect(parseNumber('30,000', 'en')).toBe(30000);
  expect(parseNumber('1,234,567.5', 'en')).toBe(1234567.5);
  expect(parseNumber('30,000', 'pt-BR')).toBe(30);
  expect(parseNumber('30.000', 'en')).toBe(30);
  expect(parseNumber('0.125', 'pt-BR')).toBe(0.125);
});

test.each(['', ' ', 'abc', '-1', '1e3', '.', '1,2,3', '30,000.5', '9'.repeat(400)])(
  '"%s" is not a number in Portuguese',
  (text) => {
    expect(parseNumber(text, 'pt-BR')).toBeUndefined();
  },
);

test('numbers are written the way each language writes them', () => {
  expect(formatNumber(1234.567, 'pt-BR')).toBe('1.234,57');
  expect(formatNumber(1234.567, 'en')).toBe('1,234.57');
});

test.each(['pt-BR', 'en'] as const)('%s reads back what it writes', (language) => {
  for (const value of [0, 0.5, 7.4, 1000, 30000.25, 1234567]) {
    expect(parseNumber(formatNumber(value, language), language)).toBe(value);
  }
});
