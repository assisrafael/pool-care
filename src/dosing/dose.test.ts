import { expect, test } from 'vitest';
import { roundAmount } from './amounts.ts';
import { dose, labelTablets, type DoseRequest } from './dose.ts';
import { defaultProducts, products, type ProductId, type Purpose } from './products.ts';
import { drainFraction, upkeepTablets } from './upkeep.ts';

/** The pool of the worked examples (`VOL-RECT`, `EX-1`, `EX-3`). */
const V = 44.8;
const ROUND = 13.816; // EX-2
const OVAL = 16.956; // EX-4

const chlorine: DoseRequest = { purpose: 'chlorine', by: 1.5 };
const partOfAlkalinity: DoseRequest = { purpose: 'alkalinityDown', by: 10, ph: 7.4 };

test.each<[string, ProductId, DoseRequest, number, number, 'g' | 'mL']>([
  ['chlorine', 'P-CAH', chlorine, V, 103, 'g'],
  ['chlorine', 'P-DIC', chlorine, V, 120, 'g'],
  ['chlorine', 'P-TRI', chlorine, V, 75, 'g'],
  ['chlorine', 'P-LIQ', chlorine, V, 487, 'mL'],
  ['raise pH', 'P-BAR', { purpose: 'phUp', ph: 7, alkalinity: 100 }, V, 1232, 'g'],
  ['raise pH', 'P-PHUL', { purpose: 'phUp', ph: 6.9 }, V, 672, 'mL'],
  ['lower pH', 'P-PHDD', { purpose: 'phDown', ph: 8, alkalinity: 100 }, V, 627, 'g'],
  ['lower pH', 'P-PHDL', { purpose: 'phDown', ph: 8.2 }, V, 896, 'mL'],
  ['lower pH in the gap', 'P-PHDL', { purpose: 'phDown', ph: 7.7 }, V, 299, 'mL'],
  ['lower pH', 'P-PHDX', { purpose: 'phDown', ph: 7.8 }, V, 224, 'mL'],
  ['alkalinity part', 'P-PHDD', partOfAlkalinity, V, 1075, 'g'],
  ['alkalinity part', 'P-PHDL', partOfAlkalinity, V, 448, 'mL'],
  ['alkalinity part', 'P-PHDX', partOfAlkalinity, V, 224, 'mL'],
  ['R-8, pH first', 'P-BAR', { purpose: 'phUp', ph: 7, alkalinity: 150 }, V, 1523, 'g'],
  ['raise alkalinity', 'P-BIC', { purpose: 'alkalinityUp', by: 40 }, V, 3046, 'g'],
  ['raise hardness', 'P-CAL', { purpose: 'hardnessUp', by: 100 }, V, 6720, 'g'],
  ['raise stabiliser', 'P-CYA', { purpose: 'cyaUp', by: 30 }, V, 1344, 'g'],
  ['EX-2 step 1', 'P-BAR', { purpose: 'phUp', ph: 7, alkalinity: 50 }, ROUND, 290, 'g'],
  ['EX-2 step 2', 'P-BIC', { purpose: 'alkalinityUp', by: 30 }, ROUND, 705, 'g'],
  ['EX-2 step 3', 'P-CAH', chlorine, ROUND, 32, 'g'],
  ['EX-3 step 5', 'P-PHDD', { purpose: 'phDown', ph: 7.8, alkalinity: 120 }, V, 448, 'g'],
  ['EX-4 step 1', 'P-PHDD', { purpose: 'phDown', ph: 7.8, alkalinity: 110 }, OVAL, 157, 'g'],
  ['EX-4 step 2', 'P-LIQ', { purpose: 'chlorine', by: 15.5 }, OVAL, 1904, 'mL'],
])('%s with %s', (_name, id, request, volume, amount, unit) => {
  const result = dose(id, request, volume);
  expect(result && { amount: roundAmount(result.amount), unit: result.unit }).toEqual({
    amount,
    unit,
  });
});

test('P-TRI upkeep and the R-DRAIN examples', () => {
  expect(upkeepTablets(V)).toBe(2);
  const stabiliser = drainFraction(120, 40, 0)!;
  const hardness = drainFraction(500, 250, 50)!;
  expect([stabiliser.toFixed(3), (stabiliser * V).toFixed(1)]).toEqual(['0.667', '29.9']);
  expect([hardness.toFixed(3), (hardness * V).toFixed(1)]).toEqual(['0.556', '24.9']);
  expect(drainFraction(500, 250, 250)).toBeUndefined();
  expect(drainFraction(200, 250, 50)).toBeUndefined();
});

test.each<[ProductId, DoseRequest['purpose'], number, number | undefined]>([
  // Rows of the tables, their edges and beyond them, for 1 m³.
  ['P-BAR', 'phUp', 6.4, 46],
  ['P-BAR', 'phUp', 6, 46],
  ['P-BAR', 'phUp', 6.7, 34],
  ['P-BAR', 'phUp', 7.2, undefined],
  ['P-PHUL', 'phUp', 7, 10],
  ['P-PHUL', 'phUp', 6.8, 15],
  ['P-PHUL', 'phUp', 6.7, 20],
  ['P-PHUL', 'phUp', 7.2, undefined],
  ['P-PHDD', 'phDown', 7.6, undefined],
  ['P-PHDD', 'phDown', 8.4, 20],
  ['P-PHDD', 'phDown', 9, 20],
  ['P-PHDL', 'phDown', 7.6, undefined],
  ['P-PHDL', 'phDown', 7.8, 10],
  ['P-PHDL', 'phDown', 8, 10],
  ['P-PHDX', 'phDown', 7.6, undefined],
  ['P-PHDX', 'phDown', 8, 5],
  ['P-PHDX', 'phDown', 8.1, 10],
])('%s %s at pH %s', (id, purpose, ph, expected) => {
  const request = { purpose, ph, alkalinity: 80 } as DoseRequest;
  const amount = dose(id, request, 1)?.amount;
  if (expected === undefined) expect(amount).toBeUndefined();
  else expect(amount).toBeCloseTo(expected, 9);
});

test.each([
  ['P-PHDD', 7.65, 1.75],
  ['P-PHDD', 8, 6],
  ['P-PHDD', 8.2, 8.5],
  ['P-PHDD', 9, 10],
  ['P-PHDL', 7.65, 2.5],
  ['P-PHDL', 7.8, 5],
  ['P-PHDL', 8.2, 10],
  ['P-PHDX', 8, 2.5],
  ['P-PHDX', 8.2, 5],
] as const)('R-14 part of %s at pH %s: %s per m³', (id, ph, expected) => {
  const request = { purpose: 'phDown', ph, alkalinity: 'notMeasured' } as const;
  expect(dose(id, request, 100)?.amount).toBeCloseTo(expected * 100);
});

test('one part never lowers alkalinity by more than 10 ppm, and never below pH 7.2', () => {
  expect(dose('P-PHDD', { purpose: 'alkalinityDown', by: 50, ph: 7.2 }, 1)?.amount).toBe(24);
  expect(dose('P-PHDD', { purpose: 'alkalinityDown', by: 10, ph: 7.1 }, 1)).toBeUndefined();
});

test('nothing is dosed from a missing or impossible number, or with the wrong product', () => {
  for (const bad of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
    expect(dose('P-CAH', chlorine, bad)).toBeUndefined();
    expect(dose('P-CAH', { purpose: 'chlorine', by: bad }, V)).toBeUndefined();
    expect(dose('P-PHUL', { purpose: 'phUp', ph: bad }, V)).toBeUndefined();
  }
  expect(dose('P-BAR', { purpose: 'phUp', ph: 7 }, V)).toBeUndefined();
  expect(dose('P-BIC', chlorine, V)).toBeUndefined();
  expect(upkeepTablets(0)).toBeUndefined();
});

test('halves are rounded up', () => {
  expect(roundAmount(2.5)).toBe(3);
  expect(roundAmount(1.005 * 100)).toBe(101);
});

test('the table holds the products of the reference with their strengths', () => {
  const strengths = Object.values(products).map(({ id, strength }) => [
    id,
    strength?.min,
    strength?.max,
  ]);
  expect(strengths).toEqual([
    ['P-CAH', 65, 65],
    ['P-DIC', 56, 56],
    ['P-TRI', 90, 90],
    ['P-LIQ', 12, 12],
    ['P-BAR', 90, 100],
    ['P-PHUL', 10, 20],
    ['P-PHDD', 50, undefined],
    ['P-PHDL', undefined, undefined],
    ['P-PHDX', 20, 25],
    ['P-BIC', 100, 100],
    ['P-CAL', 74, 74],
    ['P-CYA', 99, 100],
  ]);
});

test('every purpose has a default product that serves it', () => {
  const purposes = new Set(Object.values(products).flatMap((product) => product.purposes));
  expect(Object.keys(defaultProducts).sort()).toEqual([...purposes].sort());
  for (const [purpose, id] of Object.entries(defaultProducts)) {
    expect(products[id].purposes).toContain(purpose as Purpose);
  }
});

test('tablets of a real product, from its label (R-21)', () => {
  expect(labelTablets('PROD-GENCO-T200', V)).toBe(2);
  expect(labelTablets('PROD-GENCO-T20', V)).toBe(14);
  expect(labelTablets('PROD-GENCO-LE', V)).toBeUndefined();
  expect(dose('PROD-GENCO-T200', chlorine, V)).toBeUndefined();
});

test('no real product is dosed inside the pH range, or with acid below 7.2', () => {
  const at = (purpose: 'phUp' | 'phDown', ph: number) =>
    dose(purpose === 'phUp' ? 'PROD-MONTREAL-BARRILHA' : 'PROD-HTH-REDUTOR', { purpose, ph }, V);
  expect(at('phUp', 7.2)).toBeUndefined();
  expect(at('phDown', 7.6)).toBeUndefined();
  const part: DoseRequest = { purpose: 'alkalinityDown', by: 10, ph: 7.1 };
  expect(dose('PROD-HTH-REDUTOR', part, V)).toBeUndefined();
  expect(dose('PROD-MONTREAL-REDUTOR', part, V)).toBeUndefined();
});
