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

/** Also used by EX-8 to EX-10: everything but free chlorine and hardness in range. */
const inRange = { ph: 7.4, alkalinity: 100, cya: 40 };

test('EX-8: shock with free chlorine already high', () => {
  const input = { volume: rectangle, products: { chlorine: 'P-LIQ' } } as const;
  const readings = { ...inRange, freeChlorine: 5, hardness: 300 };
  const start = plan({ ...input, shock: true, readings });
  expect(rows(start)).toEqual([
    ['shock', 'P-LIQ', '3571 mL', 4],
    ['wait', undefined, undefined, 6],
  ]);
  expect(start.steps[0]!.notes).toEqual(['afterSunset']);
  expect(start.advice).toEqual(['chlorineHighShock']);
  expect(start.swimming).toBe(false);

  const second = plan({ ...input, readings: { ...readings, freeChlorine: 14 } });
  expect(rows(second)).toEqual([['wait', undefined, undefined, 6]]);
  expect(second.advice).toEqual(['chlorineHigh']);
  expect(plan({ ...input, readings: { ...readings, freeChlorine: 2.5 } }).swimming).toBe(true);
});

test('EX-9: hardness that draining cannot fix, chlorine', () => {
  const input = {
    volume: round,
    products: { chlorine: 'P-CAH' },
    fill: { hardness: 300 },
  } as const;
  const readings = { ...inRange, freeChlorine: 0.5, hardness: 500 };
  const start = plan({ ...input, readings });
  expect(rows(start)).toEqual([['chlorine', 'P-LIQ', '150 mL', 2]]);
  expect(start.steps[0]!.warnings).toEqual(expect.arrayContaining(['SAFE-2', 'SAFE-3', 'SAFE-4']));
  expect(start.advice).toEqual(['hardnessHigh', 'drainCannotReach', 'liquidForHardness']);
  expect(plan({ ...input, readings: { ...readings, freeChlorine: 2 } }).swimming).toBe(true);
});

test('EX-10: hardness that draining cannot fix, shock', () => {
  const input = { volume: oval, products: { chlorine: 'P-DIC' }, fill: { hardness: 250 } } as const;
  const readings = { ...inRange, freeChlorine: 4, hardness: 450 };
  const start = plan({ ...input, shock: true, readings });
  expect(rows(start)).toEqual([
    ['shock', 'P-LIQ', '1474 mL', 4],
    ['wait', undefined, undefined, 6],
  ]);
  expect(start.steps[0]!.notes).toEqual(['afterSunset']);
  expect(start.advice).toEqual([
    'hardnessHigh',
    'drainCannotReach',
    'chlorineProductReplacedLiquid',
    'liquidForHardness',
    'chlorineHighShock',
  ]);
  expect(plan({ ...input, readings: { ...readings, freeChlorine: 2.5 } }).swimming).toBe(true);
});

test('hard water without a drain never gets calcium hypochlorite (R-16)', () => {
  const input = { volume: 10, fill: { hardness: 300 } };
  const hard = { ...good, hardness: 500, freeChlorine: 0.5 };
  for (const chlorine of [undefined, 'P-CAH', 'P-DIC', 'P-TRI', 'P-LIQ'] as const) {
    for (const [shock, cya] of [
      [false, 40],
      [false, 80],
      [true, 40],
    ] as const) {
      const { steps, advice } = plan({
        ...input,
        shock,
        readings: { ...hard, cya },
        products: { chlorine },
      });
      const used = steps.find((step) => step.kind === 'chlorine' || step.kind === 'shock')!.product;
      const kept = chlorine === 'P-DIC' && !shock && cya <= 50;
      expect(used).toBe(kept ? 'P-DIC' : 'P-LIQ');
      // The reason is given unless liquid chlorine was chosen, or nothing calls for it.
      expect(advice.includes('liquidForHardness')).toBe(!kept && chlorine !== 'P-LIQ');
      expect(advice).not.toContain('chlorineProductReplaced');
    }
  }
});

test('hardness of 400, or a drain, leaves the chlorine as it was (R-16)', () => {
  const readings = { ...good, freeChlorine: 0.5 };
  for (const input of [
    { volume: 10, readings: { ...readings, hardness: 400 } },
    { volume: 10, readings: { ...readings, hardness: 500 }, fill: { hardness: 50 } },
  ]) {
    const result = plan(input);
    expect(result.steps.at(-1)!.product).toBe('P-CAH');
    expect(result.advice).not.toContain('liquidForHardness');
  }
});

test('no message about liquid chlorine without a chlorine or shock step (R-16)', () => {
  const result = plan({
    volume: 10,
    readings: { ...good, hardness: 500 },
    fill: { hardness: 300 },
  });
  expect(result.advice).toEqual(['hardnessHigh', 'drainCannotReach']);
});

test('the high chlorine message follows whether a shock step is listed (R-15)', () => {
  const readings = { ...good, cya: 40 };
  const advice = (freeChlorine: number, extra: Partial<PlanInput> = {}) =>
    plan({ volume: 10, shock: true, readings: { ...readings, freeChlorine }, ...extra }).advice;
  expect(advice(3)).toEqual([]);
  expect(advice(15.9)).toEqual(['chlorineHighShock']);
  expect(advice(16)).toEqual(['chlorineHigh']);
  // After a drain the amount comes from a new reading, so the step is listed whatever this one is.
  expect(advice(20, { readings: { ...good, cya: 120, freeChlorine: 20 } })).toEqual([
    'cyaHigh',
    'chlorineHighShock',
  ]);
});

/** Also the retest of each step, which changes without alkalinity. */
const withRetest = (result: Plan) => result.steps.map((step) => [...row(step), step.retest]);
const unmeasured = ['measureAlkalinity'];

test('EX-5: alkalinity not measured, pH below 7.2', () => {
  const input = { volume: round };
  const readings = { freeChlorine: 0.5, ph: 6.9 };
  const start = plan({ ...input, readings });
  expect(withRetest(start)).toEqual([
    ['raisePh', 'P-BAR', '352 g', 6, ['ph']],
    ['chlorine', 'P-CAH', '32 g', 2, ['freeChlorine']],
  ]);
  expect(start.advice).toEqual(unmeasured);
  expect(start.swimming).toBe(false);

  expect(withRetest(plan({ ...input, readings, products: { phUp: 'P-PHUL' } }))[0]).toEqual([
    'raisePh',
    'P-PHUL',
    '207 mL',
    2,
    ['ph'],
  ]);
  expect(rows(plan({ ...input, readings: { freeChlorine: 0.5, ph: 7.4 } }))).toEqual([
    ['chlorine', 'P-CAH', '32 g', 2],
  ]);
  expect(plan({ ...input, readings: { freeChlorine: 2, ph: 7.4 } })).toEqual({
    steps: [],
    advice: unmeasured,
    swimming: true,
  });
});

test('EX-6: alkalinity not measured, pH above 7.6', () => {
  const input = { volume: rectangle, products: { phDown: 'P-PHDD', chlorine: 'P-LIQ' } } as const;
  const start = plan({ ...input, readings: { freeChlorine: 0.5, ph: 8 } });
  expect(withRetest(start)).toEqual([
    ['lowerPh', 'P-PHDD', '269 g', 6, ['ph']],
    ['lowerPh', 'P-PHDD', undefined, 6, ['ph']],
    ['chlorine', 'P-LIQ', '487 mL', 2, ['freeChlorine']],
  ]);
  expect(start.steps.map((step) => step.notes)).toEqual([[], ['onlyIfPhHigh'], []]);
  expect(start.advice).toEqual(unmeasured);

  expect(first({ ...input, readings: { freeChlorine: 0.5, ph: 7.8 } })).toEqual([
    'lowerPh',
    'P-PHDD',
    '157 g',
    6,
  ]);
  expect(rows(plan({ ...input, readings: { freeChlorine: 0.5, ph: 7.5 } }))).toEqual([
    ['chlorine', 'P-LIQ', '487 mL', 2],
  ]);
  expect(plan({ ...input, readings: { freeChlorine: 2, ph: 7.5 } }).swimming).toBe(true);
});

test('EX-7: alkalinity not measured, pH in range', () => {
  const input = { volume: oval, products: { chlorine: 'P-LIQ' } } as const;
  const start = plan({ ...input, readings: { freeChlorine: 0.5, ph: 7.4 } });
  expect(withRetest(start)).toEqual([['chlorine', 'P-LIQ', '184 mL', 2, ['freeChlorine']]]);
  expect(start.advice).toEqual(unmeasured);
  expect(plan({ ...input, readings: { freeChlorine: 2, ph: 7.4 } }).swimming).toBe(true);
});

test('without alkalinity, a low pH after an acid part is waited out, testing pH (R-14)', () => {
  const input = { volume: 10, readings: { freeChlorine: 2, ph: 7 } };
  expect(withRetest(plan({ ...input, afterAcidPart: true }))).toEqual([
    ['wait', undefined, undefined, 24, ['ph']],
  ]);
  expect(first(input)[0]).toBe('raisePh');
});

test('without alkalinity, only measured values are tested after a drain', () => {
  const readings = { freeChlorine: 2, ph: 7.4 };
  const retest = (extra: object) =>
    plan({ volume: 10, readings: { ...readings, ...extra } }).steps[0]!.retest;
  expect(retest({ cya: 120 })).toEqual(['freeChlorine', 'ph', 'cya']);
  expect(retest({ hardness: 500 })).toEqual(['freeChlorine', 'ph', 'hardness']);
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
  expect(errors({ ph: Number.NaN, freeChlorine: undefined })).toEqual([
    'freeChlorine missing',
    'ph notANumber',
  ]);
  expect(errors({ alkalinity: undefined })).toEqual([]);
  expect(errors({ alkalinity: Number.NaN })).toEqual(['alkalinity notANumber']);
  expect(errors({}, 0)).toEqual(['volume notPositive']);
  expect(errors({ ph: 0 })).toEqual([]);
  expect(errors({ ph: 14 })).toEqual([]);
});
