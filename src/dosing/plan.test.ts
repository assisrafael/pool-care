import { expect, test } from 'vitest';
import { dosePlan, type Plan, type PlanInput, type Step } from './plan.ts';
import { poolVolume } from './volume.ts';

function plan(input: PlanInput): Plan {
  const result = dosePlan(input);
  if (!result.ok) throw new Error(JSON.stringify(result.errors));
  return result.plan;
}

/** What the tables of the worked examples state for a step. */
const row = ({ kind, product, dose, waitHours }: Step) => [
  kind,
  product,
  dose && `${dose.amount} ${dose.unit}`,
  waitHours,
];
const rows = (result: Plan) => result.steps.map(row);
const first = (input: PlanInput) => row(plan(input).steps[0]!);

const rectangle = poolVolume({ shape: 'rectangle', length: 8, width: 4, shallow: 1, deep: 1.8 })!;
const round = poolVolume({ shape: 'round', diameter: 4, shallow: 1, deep: 1.2 })!;
const oval = poolVolume({ shape: 'oval', length: 6, width: 3, shallow: 1, deep: 1.4 })!;
const good = { freeChlorine: 2, ph: 7.4, alkalinity: 100 };

test('EX-1: everything in range', () => {
  const readings = { ...good, cya: 40, hardness: 300 };
  expect(plan({ volume: rectangle, readings })).toEqual({ steps: [], advice: [], swimming: true });
});

test('EX-2: several values low, optional ones left out', () => {
  const input = { volume: round };
  const start = plan({ ...input, readings: { freeChlorine: 0.5, ph: 7, alkalinity: 50 } });
  expect(start.steps.map((step) => step.kind)).toEqual(['raisePh', 'raiseAlkalinity', 'chlorine']);
  expect(row(start.steps[0]!)).toEqual(['raisePh', 'P-BAR', '290 g', 6]);
  expect(start.steps[1]!.dose).toBeUndefined();
  expect(start.swimming).toBe(false);

  expect(first({ ...input, readings: { freeChlorine: 0.5, ph: 7.4, alkalinity: 70 } })).toEqual([
    'raiseAlkalinity',
    'P-BIC',
    '705 g',
    6,
  ]);
  expect(rows(plan({ ...input, readings: { ...good, freeChlorine: 0.5, ph: 7.5 } }))).toEqual([
    ['chlorine', 'P-CAH', '32 g', 2],
  ]);
  expect(plan({ ...input, readings: { ...good, ph: 7.5 } }).swimming).toBe(true);
});

test('EX-3: several values high, optional ones given', () => {
  const input = {
    volume: rectangle,
    products: { phDown: 'P-PHDD', chlorine: 'P-LIQ' },
    fill: { hardness: 50, cya: 0 },
  } as const;
  const start = plan({
    ...input,
    readings: { freeChlorine: 5, ph: 8, alkalinity: 150, cya: 120, hardness: 500 },
  });
  expect(rows(start)).toEqual([
    ['drain', undefined, undefined, 6],
    ['lowerAlkalinity', 'P-PHDD', undefined, 6],
    ['lowerAlkalinity', 'P-PHDD', undefined, 6],
    ['lowerAlkalinity', 'P-PHDD', undefined, 6],
    ['lowerPh', 'P-PHDD', undefined, 6],
  ]);
  const { drain } = start.steps[0]!;
  expect([drain!.share.toFixed(2), drain!.volume.toFixed(1)]).toEqual(['0.67', '29.9']);

  const after = { freeChlorine: 2, cya: 40, hardness: 200 };
  for (const [ph, alkalinity] of [
    [8, 150],
    [7.9, 140],
    [7.8, 130],
  ] as const) {
    expect(first({ ...input, readings: { ...after, ph, alkalinity } })).toEqual([
      'lowerAlkalinity',
      'P-PHDD',
      '1075 g',
      6,
    ]);
  }
  expect(rows(plan({ ...input, readings: { ...after, ph: 7.8, alkalinity: 120 } }))).toEqual([
    ['lowerPh', 'P-PHDD', '448 g', 6],
  ]);
  const end = plan({ ...input, readings: { ...after, ph: 7.5, alkalinity: 115 } });
  expect(end).toEqual({ steps: [], advice: [], swimming: true });
});

test('EX-4: shock dose', () => {
  const input = { volume: oval, products: { phDown: 'P-PHDD', chlorine: 'P-LIQ' } } as const;
  const optional = { cya: 40, hardness: 300 };
  const start = plan({
    ...input,
    shock: true,
    readings: { freeChlorine: 0.5, ph: 7.8, alkalinity: 110, ...optional },
  });
  expect(start.steps.map((step) => [step.kind, step.waitHours])).toEqual([
    ['lowerPh', 6],
    ['shock', 4],
    ['wait', 6],
  ]);
  expect(row(start.steps[0]!)).toEqual(['lowerPh', 'P-PHDD', '157 g', 6]);

  const second = plan({
    ...input,
    shock: true,
    readings: { freeChlorine: 0.5, ph: 7.5, alkalinity: 105, ...optional },
  });
  expect(row(second.steps[0]!)).toEqual(['shock', 'P-LIQ', '1904 mL', 4]);
  expect(second.steps[0]!.notes).toEqual(['afterSunset']);

  const third = plan({
    ...input,
    readings: { freeChlorine: 14, ph: 7.5, alkalinity: 105, ...optional },
  });
  expect(rows(third)).toEqual([['wait', undefined, undefined, 6]]);
  expect(third.swimming).toBe(false);

  const end = plan({
    ...input,
    readings: { freeChlorine: 2.5, ph: 7.5, alkalinity: 105, ...optional },
  });
  expect(end.swimming).toBe(true);
});

test('a shock is only given when asked for, and never with stabilised chlorine', () => {
  expect(plan({ volume: 10, readings: good }).steps).toEqual([]);
  const result = plan({
    volume: 10,
    readings: good,
    shock: true,
    products: { chlorine: 'P-DIC' },
  });
  expect(result.steps[0]).toMatchObject({ kind: 'shock', product: 'P-CAH' });
  expect(result.advice).toEqual(['shockMeasureCya', 'chlorineProductReplaced']);
});

test('stabilised chlorine is stopped above 50 ppm of cyanuric acid', () => {
  const input = { volume: 10, products: { chlorine: 'P-DIC' } } as const;
  const low = { ...good, freeChlorine: 0.5 };
  expect(first({ ...input, readings: { ...low, cya: 50 } })[1]).toBe('P-DIC');
  // Above 100 with new water that cannot bring it down, so there is no drain.
  for (const [cya, fill] of [
    [80, undefined],
    [120, { cya: 40 }],
  ] as const) {
    const result = plan({ ...input, readings: { ...low, cya }, fill });
    expect(result.steps.map((step) => [step.kind, step.product])).toEqual([['chlorine', 'P-CAH']]);
    expect(result.advice).toContain('chlorineProductReplaced');
  }
});

test('the chosen product is used, the default otherwise', () => {
  const readings = { ...good, ph: 7 };
  expect(first({ volume: 10, readings })[1]).toBe('P-BAR');
  expect(first({ volume: 10, readings, products: { phUp: 'P-PHUL' } })[1]).toBe('P-PHUL');
});

test('each step carries its safety warnings', () => {
  const { steps } = plan({
    volume: 10,
    readings: { freeChlorine: 0, ph: 8, alkalinity: 100, hardness: 100 },
  });
  const general = ['SAFE-1', 'SAFE-5', 'SAFE-6', 'SAFE-7', 'SAFE-8', 'SAFE-9'];
  expect(steps.map((step) => [step.kind, step.warnings])).toEqual([
    ['lowerPh', [...general, 'SAFE-2'].sort()],
    ['chlorine', [...general, 'SAFE-2', 'SAFE-3', 'SAFE-4'].sort()],
    ['raiseHardness', general],
  ]);
});

test('optional values left out produce no step; stabiliser only where it helps', () => {
  const kinds = (input: Partial<PlanInput>) =>
    plan({ volume: 10, readings: { ...good, cya: 10 }, ...input }).steps.map((step) => step.kind);
  expect(plan({ volume: 10, readings: good }).steps).toEqual([]);
  expect(kinds({})).toEqual(['raiseCya']);
  expect(kinds({ indoor: true })).toEqual([]);
  expect(kinds({ products: { chlorine: 'P-TRI' } })).toEqual([]);
});

test('values too high with nothing to lower them give advice', () => {
  const result = plan({ volume: 10, readings: { ...good, cya: 80, hardness: 450 } });
  expect(result.advice).toEqual(['cyaHigh', 'hardnessHigh', 'testFillHardness']);
  expect(result.steps.map((step) => [step.kind, step.drain])).toEqual([['drain', undefined]]);
  const hardWater = plan({
    volume: 10,
    readings: { ...good, hardness: 450 },
    fill: { hardness: 300 },
  });
  expect(hardWater).toEqual({
    steps: [],
    advice: ['hardnessHigh', 'drainCannotReach'],
    swimming: true,
  });
});

test('after an acid part, a low pH is waited out first (R-8)', () => {
  const input = { volume: 10, readings: { ...good, ph: 7, alkalinity: 140 } };
  expect(first({ ...input, afterAcidPart: true })).toEqual(['wait', undefined, undefined, 24]);
  expect(first(input)[0]).toBe('raisePh');
});

test('impossible or missing readings are refused with a reason', () => {
  const errors = (readings: object, volume = 10) => {
    const result = dosePlan({ volume, readings: { ...good, ...readings } });
    return result.ok ? [] : result.errors.map(({ field, reason }) => `${field} ${reason}`);
  };
  expect(errors({ freeChlorine: -1, alkalinity: -5, cya: -1, hardness: -1 })).toEqual([
    'freeChlorine negative',
    'alkalinity negative',
    'cya negative',
    'hardness negative',
  ]);
  expect(errors({ ph: -0.1 })).toEqual(['ph phOutOfRange']);
  expect(errors({ ph: 14.1 })).toEqual(['ph phOutOfRange']);
  expect(errors({ ph: Number.NaN, alkalinity: undefined })).toEqual([
    'ph notANumber',
    'alkalinity missing',
  ]);
  expect(errors({}, 0)).toEqual(['volume notPositive']);
  expect(errors({ ph: 0 })).toEqual([]);
  expect(errors({ ph: 14 })).toEqual([]);
});
