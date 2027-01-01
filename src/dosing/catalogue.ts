// The real products of docs/PRODUCTS.md, keyed by the same IDs. Built in and read-only: the data
// changes only with the document and a new app version. Figures are what the label says; how to
// dose with them is a matter for docs/DOSING.md.
import type { ProductId, Strength } from './products.ts';

/** A water-correction type of the dose plan, or a kind the plan never uses. */
export type ChemicalType = ProductId | 'algaecide' | 'flocculant';

/** One figure, or a range as `[low, high]`. */
export type Figure = number | readonly [low: number, high: number];

/** Grams or millilitres. */
export type Unit = 'g' | 'mL';

/** Amounts are per m³ of water. pH bounds are as the label writes them. */
export type LabelDose =
  | {
      kind: 'volume';
      unit: Unit;
      amount: Figure;
      /** How often the label says to repeat it, when it does. */
      every?: 'day' | 'otherDay' | 'week';
      /** Set when the label has more than one dose by use. */
      use?: 'shock' | 'maintenance';
      /** Grams of pH raiser the label adds with it. */
      phRaiserGrams?: number;
    }
  | {
      kind: 'tablets';
      tablets: number;
      perCubicMetres: number;
      tabletGrams: number;
      lastsDays?: Figure;
      /** How much more the label asks for in a heated pool. */
      heatedExtraPercent?: number;
    }
  /** A band without `from` is "below `to`", one without `to` is "above `from`". */
  | {
      kind: 'phBands';
      unit: Unit;
      bands: readonly { from?: number; to?: number; amount: Figure }[];
    }
  /** Amounts at exact pH readings, one for each alkalinity column when the label has them. */
  | {
      kind: 'phTable';
      unit: Unit;
      alkalinities?: readonly number[];
      rows: readonly { ph: number; amounts: readonly Figure[] }[];
    }
  /** One dose when alkalinity is above a limit. */
  | { kind: 'alkalinityAbove'; unit: Unit; ppm: number; amount: number }
  /** The dose that moves alkalinity or calcium hardness by 10 ppm. */
  | { kind: 'perTenPpm'; unit: Unit; amount: number; phChange?: number };

/** The times on the label, in minutes. A missing field means the label gives no figure. */
export interface LabelWait {
  /** Filtering or recirculating. */
  filter?: Figure;
  /** Settling with the pump off. */
  rest?: Figure;
  /** Until the next test. */
  retest?: number | 'nextMorning' | 'nextDay';
  /** Until the next test when chlorine was found too low, or too high. */
  retestWhenLow?: number;
  retestWhenHigh?: number;
  /** Until swimming. */
  swim?: number;
  /** The pool may be used only after vacuuming. */
  swimAfterVacuum?: true;
  /** Between the product and chlorine. */
  chlorineGap?: number;
}

export interface CatalogueProduct {
  brand: string;
  /** The name on the label, the same in every language. */
  name: string;
  type: ChemicalType;
  /** Available chlorine. `undefined` when not published or when the product has none. */
  strength?: Strength;
  /** Empty when the maker publishes no dose. */
  doses: readonly LabelDose[];
  wait: LabelWait;
  /** An algaecide with copper, which can stain walls and floor (docs/DOSING.md `R-17`). */
  copper?: true;
}

const hours = (count: number) => count * 60;

const exactly = (percent: number): Strength => ({ min: percent, max: percent });

const perVolume = (
  unit: Unit,
  amount: Figure,
  more?: Pick<Extract<LabelDose, { kind: 'volume' }>, 'every' | 'use' | 'phRaiserGrams'>,
): LabelDose => ({ kind: 'volume', unit, amount, ...more });

const bigTablets = (lastsDays?: Figure, heatedExtraPercent?: number): LabelDose => ({
  kind: 'tablets',
  tablets: 1,
  perCubicMetres: 30,
  tabletGrams: 200,
  lastsDays,
  heatedExtraPercent,
});

// Waits that several products of one maker share.
const hthChlorineWait: LabelWait = { retestWhenLow: hours(2), retestWhenHigh: hours(6) };
const hidroallGranulatedWait: LabelWait = { filter: hours(1), retest: 'nextMorning' };
const hidroallTabletWait: LabelWait = { retest: hours(8) };

const entries = {
  'PROD-GENCO-LE': {
    brand: 'Genco',
    name: 'L.E. Cloro Granulado Múltipla Ação 3 em 1',
    type: 'P-DIC',
    strength: exactly(40.8),
    doses: [perVolume('g', [3, 4], { every: 'day' })],
    wait: {},
  },
  'PROD-GENCO-GENCLOR': {
    brand: 'Genco',
    name: 'GENCLOR Cloro Granulado Estabilizado',
    type: 'P-DIC',
    strength: exactly(56),
    doses: [perVolume('g', [2, 3], { every: 'day' })],
    wait: {},
  },
  'PROD-GENCO-POOLTRAT': {
    brand: 'Genco',
    name: 'POOL-TRAT Cloro Granulado',
    type: 'P-CAH',
    strength: exactly(65),
    doses: [perVolume('g', [3, 6], { every: 'day' })],
    wait: {},
  },
  'PROD-GENCO-TAB3EM1': {
    brand: 'Genco',
    name: 'Tabletes Múltipla Ação 3 em 1 (200 g)',
    type: 'P-TRI',
    strength: exactly(85),
    doses: [bigTablets([7, 10], 50)],
    wait: {},
  },
  'PROD-GENCO-T200': {
    brand: 'Genco',
    name: 'GENCLOR T-200 Tabletes Cloro Estabilizado',
    type: 'P-TRI',
    strength: exactly(90),
    doses: [bigTablets([7, 10], 50)],
    wait: {},
  },
  'PROD-GENCO-T20': {
    brand: 'Genco',
    name: 'GENCLOR T-20 Tabletes Cloro Estabilizado',
    type: 'P-TRI',
    strength: exactly(90),
    doses: [
      {
        kind: 'tablets',
        tablets: 3,
        perCubicMetres: 10,
        tabletGrams: 20,
        lastsDays: [3, 4],
        heatedExtraPercent: 50,
      },
    ],
    wait: {},
  },
  'PROD-HTH-TRADICIONAL': {
    brand: 'HTH',
    name: 'Cloro Concentrado Tradicional',
    type: 'P-CAH',
    strength: exactly(65),
    doses: [perVolume('g', 4, { every: 'otherDay' })],
    wait: hthChlorineWait,
  },
  'PROD-HTH-SMART': {
    brand: 'HTH',
    name: 'Cloro Granulado Smart',
    type: 'P-CAH',
    strength: exactly(40),
    doses: [],
    wait: {},
  },
  'PROD-HTH-10EM1': {
    brand: 'HTH',
    name: 'Cloro Multiação 10 em 1',
    type: 'P-CAH',
    doses: [perVolume('g', 4.4, { every: 'otherDay' })],
    wait: hthChlorineWait,
  },
  'PROD-HTH-DICLORO': {
    brand: 'HTH',
    name: 'Dicloro Estabilizado',
    type: 'P-DIC',
    doses: [perVolume('g', 4, { every: 'otherDay' })],
    wait: hthChlorineWait,
  },
  'PROD-HIDROALL-HIDROSAN': {
    brand: 'Hidroall',
    name: 'Hidrosan',
    type: 'P-DIC',
    strength: exactly(43),
    doses: [perVolume('g', 4)],
    wait: hidroallGranulatedWait,
  },
  'PROD-HIDROALL-HIDROSAN5': {
    brand: 'Hidroall',
    name: 'Hidrosan 5 em 1',
    type: 'P-DIC',
    strength: exactly(43),
    doses: [perVolume('g', 4)],
    wait: hidroallGranulatedWait,
  },
  'PROD-HIDROALL-MAXDICLORO': {
    brand: 'Hidroall',
    name: 'Max Dicloro 60',
    type: 'P-DIC',
    strength: exactly(60),
    doses: [perVolume('g', 4)],
    wait: hidroallGranulatedWait,
  },
  'PROD-HIDROALL-MAXHIPO': {
    brand: 'Hidroall',
    name: 'Max Hipoclorito 65',
    type: 'P-CAH',
    strength: exactly(65),
    doses: [perVolume('g', 4)],
    wait: hidroallGranulatedWait,
  },
  'PROD-HIDROALL-PAST5': {
    brand: 'Hidroall',
    name: 'Hidrosan 5 em 1 Pastilha',
    type: 'P-TRI',
    strength: exactly(85.5),
    doses: [bigTablets()],
    wait: hidroallTabletWait,
  },
  'PROD-HIDROALL-MAXTRICLORO': {
    brand: 'Hidroall',
    name: 'Max Tricloro 90 Pastilha',
    type: 'P-TRI',
    strength: exactly(90),
    doses: [bigTablets()],
    wait: hidroallTabletWait,
  },
  'PROD-HIDROAZUL-DICLORO': {
    brand: 'Hidroazul',
    name: 'Cloro Dicloro Orgânico',
    type: 'P-DIC',
    strength: exactly(56),
    // The routine dose comes first: it is the one the plan and the routine screen use.
    doses: [
      perVolume('g', 2, { use: 'maintenance', every: 'otherDay' }),
      perVolume('g', 10, { use: 'shock' }),
    ],
    wait: { filter: hours(2), swim: 30 },
  },
  'PROD-HTH-PHPO': {
    brand: 'HTH',
    name: 'Elevador de pH Pó',
    type: 'P-BAR',
    doses: [
      {
        kind: 'phBands',
        unit: 'g',
        bands: [
          { from: 6.8, to: 7.0, amount: 5 },
          { to: 6.8, amount: 10 },
        ],
      },
    ],
    wait: { filter: hours(6), retest: hours(6) },
  },
  'PROD-GENCO-BARRILHA': {
    brand: 'Genco',
    name: 'pH+ MAIS Barrilha',
    type: 'P-BAR',
    doses: [
      {
        kind: 'phTable',
        unit: 'g',
        alkalinities: [80, 120],
        rows: [
          { ph: 6.4, amounts: [46, 74] },
          { ph: 6.6, amounts: [38, 61] },
          { ph: 6.8, amounts: [30, 48] },
          { ph: 7.0, amounts: [21, 34] },
          { ph: 7.2, amounts: [13, 21] },
        ],
      },
    ],
    wait: { filter: [30, 60], retest: hours(1), swim: 30 },
  },
  'PROD-MONTREAL-BARRILHA': {
    brand: 'Montreal',
    name: 'Barrilha pH+',
    type: 'P-BAR',
    doses: [
      {
        kind: 'phTable',
        unit: 'g',
        rows: [
          { ph: 6.8, amounts: [[20, 40]] },
          { ph: 7.0, amounts: [[10, 20]] },
          { ph: 7.2, amounts: [[5, 10]] },
          { ph: 7.4, amounts: [5] },
          { ph: 7.6, amounts: [0] },
        ],
      },
    ],
    wait: { retest: 'nextDay' },
  },
  'PROD-SUALL-BARRILHA': {
    brand: 'Suall',
    name: 'Elevador de pH Barrilha',
    type: 'P-BAR',
    doses: [
      {
        kind: 'phBands',
        unit: 'g',
        bands: [
          { from: 6.8, to: 7.0, amount: [10, 20] },
          { to: 6.8, amount: [20, 40] },
        ],
      },
    ],
    wait: { filter: hours(3), retest: hours(24) },
  },
  'PROD-HTH-PHLIQ': {
    brand: 'HTH',
    name: 'Elevador de pH Líquido',
    type: 'P-PHUL',
    doses: [
      {
        kind: 'phBands',
        unit: 'mL',
        bands: [
          { from: 6.8, to: 7.0, amount: 15 },
          { to: 6.8, amount: 20 },
        ],
      },
    ],
    wait: { filter: hours(2), retest: hours(2), swim: hours(1) },
  },
  'PROD-GENCO-PHLIQ': {
    brand: 'Genco',
    name: 'pH+ MAIS Líquido',
    type: 'P-PHUL',
    doses: [
      {
        kind: 'phBands',
        unit: 'mL',
        bands: [
          { from: 7.0, to: 7.2, amount: 10 },
          { from: 6.8, to: 7.0, amount: 15 },
          { to: 6.8, amount: 20 },
        ],
      },
    ],
    wait: { filter: [30, 60], retest: hours(2), swim: 30 },
  },
  'PROD-HTH-REDUTOR': {
    brand: 'HTH',
    name: 'Redutor de Alcalinidade e pH Extra Forte',
    type: 'P-PHDX',
    doses: [
      {
        kind: 'phBands',
        unit: 'mL',
        bands: [
          { from: 7.4, to: 8.0, amount: 5 },
          { from: 8.0, amount: 10 },
        ],
      },
      { kind: 'alkalinityAbove', unit: 'mL', ppm: 120, amount: 5 },
      { kind: 'perTenPpm', unit: 'mL', amount: 5, phChange: -0.2 },
    ],
    wait: { filter: hours(6), retest: hours(6), swim: hours(1) },
  },
  'PROD-MONTREAL-REDUTOR': {
    brand: 'Montreal',
    name: 'Super Redutor',
    type: 'P-PHDX',
    doses: [
      {
        kind: 'phBands',
        unit: 'mL',
        bands: [
          { from: 7.6, to: 8.0, amount: 5 },
          { from: 8.0, amount: 10 },
        ],
      },
      { kind: 'alkalinityAbove', unit: 'mL', ppm: 120, amount: 5 },
    ],
    wait: { filter: [hours(2), hours(4)], retest: 'nextMorning', swim: hours(2) },
  },
  'PROD-GENCO-PHMENOS': {
    brand: 'Genco',
    name: 'pH- MENOS Líquido',
    type: 'P-PHDL',
    doses: [
      {
        kind: 'phBands',
        unit: 'mL',
        bands: [
          { from: 7.8, to: 8.0, amount: 10 },
          { from: 8.0, amount: 20 },
        ],
      },
      { kind: 'perTenPpm', unit: 'mL', amount: 10 },
    ],
    wait: { filter: [30, 60], retest: 'nextDay', swim: 30 },
  },
  'PROD-HIDROALL-REDUTOR': {
    brand: 'Hidroall',
    name: 'Redutor de pH e alcalinidade',
    type: 'P-PHDL',
    doses: [
      {
        kind: 'phTable',
        unit: 'mL',
        alkalinities: [80, 100, 120],
        rows: [
          { ph: 7.4, amounts: [0, 0, 0] },
          { ph: 7.6, amounts: [9, 12, 14] },
          { ph: 7.8, amounts: [14, 18, 21] },
          { ph: 8.0, amounts: [19, 23, 27] },
          { ph: 8.2, amounts: [21, 26, 30] },
        ],
      },
      { kind: 'perTenPpm', unit: 'mL', amount: 15 },
    ],
    wait: { filter: hours(1), retest: 'nextDay' },
  },
  'PROD-HTH-ALCALINIDADE': {
    brand: 'HTH',
    name: 'Elevador de Alcalinidade',
    type: 'P-BIC',
    doses: [{ kind: 'perTenPpm', unit: 'g', amount: 17 }],
    wait: { filter: hours(6), retest: hours(6), swim: hours(1) },
  },
  'PROD-GENCO-PHCERTO': {
    brand: 'Genco',
    name: 'pH CERTO Estabilizante de pH',
    type: 'P-BIC',
    doses: [{ kind: 'perTenPpm', unit: 'g', amount: 17 }],
    wait: { filter: [30, 60], retest: 'nextDay' },
  },
  'PROD-HIDROALL-ALCALINIDADE': {
    brand: 'Hidroall',
    name: 'Elevador de alcalinidade',
    type: 'P-BIC',
    doses: [{ kind: 'perTenPpm', unit: 'g', amount: 20 }],
    wait: { filter: hours(3), retest: hours(24) },
  },
  'PROD-HIDROALL-DUREZA': {
    brand: 'Hidroall',
    name: 'Elevador de dureza cálcica',
    type: 'P-CAL',
    doses: [{ kind: 'perTenPpm', unit: 'g', amount: 15 }],
    wait: { filter: 30, retest: 'nextDay', swim: 30 },
  },
  'PROD-HTH-ALGCHOQUE': {
    brand: 'HTH',
    name: 'Algicida Choque',
    type: 'algaecide',
    doses: [perVolume('mL', 7)],
    wait: { filter: hours(6), rest: [hours(8), hours(12)], swimAfterVacuum: true },
  },
  'PROD-HTH-ALGMANUT': {
    brand: 'HTH',
    name: 'Algicida de Manutenção',
    type: 'algaecide',
    doses: [perVolume('mL', 5, { every: 'week' })],
    wait: { swim: hours(1), chlorineGap: 10 },
  },
  'PROD-HTH-ULTRACLEAR': {
    brand: 'HTH',
    name: 'Ultra Clear',
    type: 'algaecide',
    doses: [perVolume('mL', 10, { every: 'week' })],
    wait: { swim: hours(1), chlorineGap: 10 },
  },
  'PROD-GENCO-ALGCHOQUE': {
    brand: 'Genco',
    name: 'Algicida de Choque',
    type: 'algaecide',
    copper: true,
    doses: [perVolume('mL', [5, 7])],
    wait: { filter: [30, 60], swim: 30, chlorineGap: hours(12) },
  },
  'PROD-GENCO-ALGMANUT': {
    brand: 'Genco',
    name: 'Algicida de Manutenção',
    type: 'algaecide',
    copper: true,
    doses: [perVolume('mL', [3, 5], { every: 'week' })],
    wait: { swim: 30, chlorineGap: hours(12) },
  },
  'PROD-GENCO-GENPOOL': {
    brand: 'Genco',
    name: 'GENPOOL Algicida sem Cobre',
    type: 'algaecide',
    doses: [
      perVolume('mL', [20, 30], { use: 'shock' }),
      perVolume('mL', 10, { use: 'maintenance', every: 'week' }),
    ],
    wait: { filter: [30, 60], swim: 30 },
  },
  'PROD-HIDROALL-ALGCHOQUE': {
    brand: 'Hidroall',
    name: 'Algicida de Choque',
    type: 'algaecide',
    copper: true,
    doses: [perVolume('mL', 6)],
    wait: { filter: hours(3), rest: hours(8), swimAfterVacuum: true },
  },
  'PROD-HIDROALL-ALGMANUT': {
    brand: 'Hidroall',
    name: 'Algicida de Manutenção',
    type: 'algaecide',
    copper: true,
    doses: [perVolume('mL', 4, { every: 'week' })],
    wait: { filter: hours(1), swim: hours(1) },
  },
  'PROD-HIDROAZUL-ALGCHOQUE': {
    brand: 'Hidroazul',
    name: 'Algicida Choque',
    type: 'algaecide',
    copper: true,
    doses: [perVolume('mL', 7)],
    wait: { filter: hours(1), rest: hours(12), chlorineGap: hours(8) },
  },
  'PROD-HTH-MAXFLOC': {
    brand: 'HTH',
    name: 'Clarifica Maxfloc',
    type: 'flocculant',
    doses: [perVolume('mL', 6)],
    wait: {
      filter: hours(6),
      rest: hours(12),
      swim: hours(1),
      swimAfterVacuum: true,
      chlorineGap: 10,
    },
  },
  'PROD-HTH-AGUATURVA': {
    brand: 'HTH',
    name: 'Solução Água Turva',
    type: 'flocculant',
    doses: [perVolume('mL', 20)],
    wait: { filter: [5, 10], rest: hours(12), swimAfterVacuum: true },
  },
  'PROD-GENCO-GENFLOC': {
    brand: 'Genco',
    name: 'Clarificante e Auxiliar de Filtração GENFLOC',
    type: 'flocculant',
    doses: [perVolume('mL', [3, 6])],
    wait: { filter: [hours(6), hours(8)] },
  },
  'PROD-GENCO-SULFATO': {
    brand: 'Genco',
    name: 'Sulfato de Alumínio',
    type: 'flocculant',
    doses: [perVolume('g', 40, { phRaiserGrams: 16 })],
    wait: { rest: [hours(6), hours(12)] },
  },
  'PROD-HIDROALL-HIDROFLOC': {
    brand: 'Hidroall',
    name: 'Hidrofloc',
    type: 'flocculant',
    doses: [perVolume('mL', [3, 6])],
    wait: { filter: hours(1), swimAfterVacuum: true },
  },
  'PROD-HIDROALL-SULFATO': {
    brand: 'Hidroall',
    name: 'Sulfato de alumínio',
    type: 'flocculant',
    doses: [perVolume('g', 30, { phRaiserGrams: 20 })],
    wait: { filter: hours(3) },
  },
  'PROD-SUALL-SULFATO': {
    brand: 'Suall',
    name: 'Decantador de Impurezas, Sulfato de Alumínio',
    type: 'flocculant',
    doses: [perVolume('g', 40)],
    wait: { filter: hours(1), rest: hours(12) },
  },
} satisfies Record<`PROD-${string}`, CatalogueProduct>;

export type CatalogueId = keyof typeof entries;

export const catalogue: Readonly<Record<CatalogueId, Readonly<CatalogueProduct>>> = entries;
