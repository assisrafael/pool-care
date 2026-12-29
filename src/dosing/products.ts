// The built-in product table, docs/DOSING.md "Products". Users cannot change it.
import type { Language } from '../i18n.tsx';

export type ProductId =
  | 'P-CAH'
  | 'P-DIC'
  | 'P-TRI'
  | 'P-LIQ'
  | 'P-BAR'
  | 'P-PHUL'
  | 'P-PHDD'
  | 'P-PHDL'
  | 'P-PHDX'
  | 'P-BIC'
  | 'P-CAL'
  | 'P-CYA';

/** What a product is used for. */
export type Purpose =
  | 'chlorine'
  | 'phUp'
  | 'phDown'
  | 'alkalinityUp'
  | 'alkalinityDown'
  | 'hardnessUp'
  | 'cyaUp';

/**
 * The typical strength in percent, of available chlorine for the chlorine products. A single figure
 * has `min` equal to `max`; "at least" has no `max`.
 */
export interface Strength {
  min: number;
  max?: number;
}

export interface Product {
  id: ProductId;
  /** Names on the label. */
  names: Record<Language, string>;
  /** `undefined` when the maker does not publish it. */
  strength: Strength | undefined;
  /** What it changes: the values it raises or lowers on purpose. */
  purposes: readonly Purpose[];
}

const exactly = (percent: number): Strength => ({ min: percent, max: percent });

export const products: Readonly<Record<ProductId, Product>> = {
  'P-CAH': {
    id: 'P-CAH',
    names: {
      'pt-BR': 'Cloro granulado; hipoclorito de cálcio; cloro concentrado tradicional',
      en: 'Granular chlorine; calcium hypochlorite',
    },
    strength: exactly(65),
    purposes: ['chlorine'],
  },
  'P-DIC': {
    id: 'P-DIC',
    names: {
      'pt-BR': 'Cloro granulado estabilizado; dicloro',
      en: 'Stabilised granular chlorine; dichlor',
    },
    strength: exactly(56),
    purposes: ['chlorine'],
  },
  'P-TRI': {
    id: 'P-TRI',
    names: {
      'pt-BR': 'Pastilha / tablete de cloro; tricloro',
      en: 'Chlorine tablet; trichlor',
    },
    strength: exactly(90),
    purposes: ['chlorine'],
  },
  'P-LIQ': {
    id: 'P-LIQ',
    names: {
      'pt-BR': 'Cloro líquido; hipoclorito de sódio',
      en: 'Liquid chlorine; sodium hypochlorite',
    },
    strength: exactly(12),
    purposes: ['chlorine'],
  },
  'P-BAR': {
    id: 'P-BAR',
    names: {
      'pt-BR': 'Barrilha; elevador de pH (pó); pH+ Mais',
      en: 'Soda ash; pH increaser (powder)',
    },
    strength: { min: 90, max: 100 },
    purposes: ['phUp'],
  },
  'P-PHUL': {
    id: 'P-PHUL',
    names: {
      'pt-BR': 'Elevador de pH líquido; pH+ Mais líquido',
      en: 'Liquid pH increaser',
    },
    strength: { min: 10, max: 20 },
    purposes: ['phUp'],
  },
  'P-PHDD': {
    id: 'P-PHDD',
    names: {
      'pt-BR': 'Redutor de pH e alcalinidade (pó / granulado)',
      en: 'pH and alkalinity reducer (powder / granules)',
    },
    strength: { min: 50 },
    purposes: ['phDown', 'alkalinityDown'],
  },
  'P-PHDL': {
    id: 'P-PHDL',
    names: {
      'pt-BR': 'pH− Menos líquido; redutor de pH',
      en: 'Liquid pH reducer',
    },
    strength: undefined,
    purposes: ['phDown', 'alkalinityDown'],
  },
  'P-PHDX': {
    id: 'P-PHDX',
    names: {
      'pt-BR': 'Redutor de alcalinidade e pH extra forte',
      en: 'Extra strong alkalinity and pH reducer',
    },
    strength: { min: 20, max: 25 },
    purposes: ['phDown', 'alkalinityDown'],
  },
  'P-BIC': {
    id: 'P-BIC',
    names: {
      'pt-BR': 'Elevador de alcalinidade; bicarbonato de sódio',
      en: 'Alkalinity increaser; sodium bicarbonate',
    },
    strength: exactly(100),
    purposes: ['alkalinityUp'],
  },
  'P-CAL': {
    id: 'P-CAL',
    names: {
      'pt-BR': 'Elevador de dureza cálcica',
      en: 'Calcium hardness increaser',
    },
    // An estimate, see "P-CAL strength" in the reference.
    strength: exactly(74),
    purposes: ['hardnessUp'],
  },
  'P-CYA': {
    id: 'P-CYA',
    names: {
      'pt-BR': 'Estabilizante de cloro; ácido cianúrico',
      en: 'Chlorine stabiliser; cyanuric acid',
    },
    strength: { min: 99, max: 100 },
    purposes: ['cyaUp'],
  },
};

export const defaultProducts: Readonly<Record<Purpose, ProductId>> = {
  chlorine: 'P-CAH',
  phUp: 'P-BAR',
  phDown: 'P-PHDD',
  alkalinityUp: 'P-BIC',
  alkalinityDown: 'P-PHDD',
  hardnessUp: 'P-CAL',
  cyaUp: 'P-CYA',
};
