// The products this device prefers, one for each group of the table in `src/dosing/`.
import { defaultProducts, products, type ProductId, type Purpose } from './dosing/products.ts';
import { load, save } from './storage.ts';

/**
 * The groups the owner chooses in, each with the purposes its choice covers. Lowering pH and
 * lowering alkalinity are one group: the same products do both.
 */
export const productGroups = {
  chlorine: ['chlorine'],
  phUp: ['phUp'],
  phDown: ['phDown', 'alkalinityDown'],
  alkalinityUp: ['alkalinityUp'],
  hardnessUp: ['hardnessUp'],
  cyaUp: ['cyaUp'],
} as const satisfies Record<string, readonly [Purpose, ...Purpose[]]>;

export type Group = keyof typeof productGroups;
export type Choices = Partial<Record<Group, ProductId>>;

export const groups = Object.keys(productGroups) as Group[];

export function productsOf(group: Group): ProductId[] {
  return Object.values(products)
    .filter((product) => productGroups[group].every((use) => product.purposes.includes(use)))
    .map((product) => product.id);
}

export function defaultOf(group: Group): ProductId {
  return defaultProducts[productGroups[group][0]];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/** The saved choices. One that is not in the table, or not in its group, counts as no choice. */
export function loadChoices(): Choices {
  const saved = load('products', 1, isRecord) ?? {};
  const choices: Choices = {};
  for (const group of groups) {
    const id = productsOf(group).find((option) => option === saved[group]);
    if (id) choices[group] = id;
  }
  return choices;
}

export function saveChoices(choices: Choices): void {
  save('products', 1, choices);
}

/** The product to dose with for each purpose: the owner's choice, or else the default. */
export function chosenProducts(choices: Choices = loadChoices()): Record<Purpose, ProductId> {
  const result = { ...defaultProducts };
  for (const group of groups) {
    const id = choices[group];
    if (id) for (const purpose of productGroups[group]) result[purpose] = id;
  }
  return result;
}
