// The products the owner has added, in the groups below: generic types of `src/dosing/products.ts`
// and real products of `src/dosing/catalogue.ts`. There is one list shared by the pools, and a pool
// may have its own instead.
import { catalogue } from './dosing/catalogue.ts';
import { isCatalogueId, typeOf, type ChosenId } from './dosing/dose.ts';
import { defaultProducts, products, type ProductId, type Purpose } from './dosing/products.ts';
import { poolKey } from './pool.storage.ts';
import { load, remove, save } from './storage.ts';

/**
 * The water-correction groups, each with the purposes its choice covers. Lowering pH and lowering
 * alkalinity are one group: the same products do both.
 */
export const productGroups = {
  chlorine: ['chlorine'],
  phUp: ['phUp'],
  phDown: ['phDown', 'alkalinityDown'],
  alkalinityUp: ['alkalinityUp'],
  hardnessUp: ['hardnessUp'],
  cyaUp: ['cyaUp'],
} as const satisfies Record<string, readonly [Purpose, ...Purpose[]]>;

export type CorrectionGroup = keyof typeof productGroups;
/** For the green water guide: never in the dose plan, and with no generic type. */
const guideGroups = ['algaecide', 'flocculant'] as const;
export type GuideGroup = (typeof guideGroups)[number];
export type Group = CorrectionGroup | GuideGroup;

/** The added products of each group. The first is the one in use: the last used, or first added. */
export type Choices = Partial<Record<Group, ChosenId[]>>;

export const correctionGroups = Object.keys(productGroups) as CorrectionGroup[];
export const groups: readonly Group[] = [...correctionGroups, ...guideGroups];

export function isGuideGroup(group: Group): group is GuideGroup {
  return guideGroups.some((guide) => guide === group);
}

/** The generic types of a group, then its real products by brand. */
export function productsOf(group: Group): ChosenId[] {
  const serves = (type: ProductId) => {
    const purposes: readonly Purpose[] = products[type].purposes;
    return !isGuideGroup(group) && productGroups[group].every((use) => purposes.includes(use));
  };
  const generic = Object.values(products)
    .map((product) => product.id)
    .filter(serves);
  const real = Object.keys(catalogue)
    .filter(isCatalogueId)
    .filter((id) => {
      if (isGuideGroup(group)) return catalogue[id].type === group;
      const type = typeOf(id);
      return type !== undefined && serves(type);
    })
    .sort((a, b) => catalogue[a].brand.localeCompare(catalogue[b].brand));
  return [...generic, ...real];
}

export function defaultOf(group: CorrectionGroup): ProductId {
  return defaultProducts[productGroups[group][0]];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/**
 * A choice saved when each group had a single product. The extra strong reducer type then stood for
 * the HTH product, which has the same doses (docs/PRODUCTS.md).
 */
function fromSingle(saved: unknown): unknown {
  const reducer = 'PROD-HTH-REDUTOR';
  return saved === 'P-PHDX' && isCatalogueId(reducer) ? reducer : saved;
}

/** The saved ticks. One that is not in the app, or not in its group, is left out. */
function readChoices(saved: Record<string, unknown>): Choices {
  const choices: Choices = {};
  for (const group of groups) {
    const value = saved[group];
    const ticked: unknown[] = Array.isArray(value) ? value : [fromSingle(value)];
    const options = productsOf(group);
    const ids = [...new Set(ticked)].flatMap((id) => options.find((option) => option === id) ?? []);
    if (ids.length > 0) choices[group] = ids;
  }
  return choices;
}

export function loadSharedChoices(): Choices {
  return readChoices(load('products', 1, isRecord) ?? {});
}

/** The list of its own of the chosen pool, or of the pool given; `undefined` when it has none. */
export function loadOwnChoices(id?: string): Choices | undefined {
  const saved = load(poolKey('own-products', id), 1, isRecord);
  return saved && readChoices(saved);
}

/** The list the chosen pool uses: its own, or else the shared one. */
export function loadChoices(): Choices {
  return loadOwnChoices() ?? loadSharedChoices();
}

/** Saves to the list the chosen pool uses. */
export function saveChoices(choices: Choices): void {
  save(loadOwnChoices() ? poolKey('own-products') : 'products', 1, choices);
}

export function saveSharedChoices(choices: Choices): void {
  save('products', 1, choices);
}

/** Gives the chosen pool a list of its own, which starts as a copy of the shared one. */
export function startOwnList(): void {
  save(poolKey('own-products'), 1, loadSharedChoices());
}

/** Discards the chosen pool's own list, so that it uses the shared one again. */
export function dropOwnList(): void {
  remove(poolKey('own-products'), 1);
}

/**
 * Every ticked product for each purpose it serves, in the order of `productsOf`, so that switching
 * the one in use does not move the options.
 */
export function tickedProducts(choices: Choices): Partial<Record<Purpose, ChosenId[]>> {
  const result: Partial<Record<Purpose, ChosenId[]>> = {};
  for (const group of correctionGroups) {
    const ticked = productsOf(group).filter((id) => choices[group]?.includes(id));
    for (const purpose of productGroups[group]) result[purpose] = ticked;
  }
  return result;
}

/** The choices with a ticked product put first in its group, which makes it the one in use. */
export function inUse(choices: Choices, id: ChosenId): Choices {
  const result: Choices = { ...choices };
  for (const group of correctionGroups) {
    const ids = choices[group];
    if (ids?.includes(id)) result[group] = [id, ...ids.filter((other) => other !== id)];
  }
  return result;
}

/** The choices with these products in a group; a group with none is left out. */
export function withGroup(choices: Choices, group: Group, ids: ChosenId[]): Choices {
  const result: Choices = { ...choices, [group]: ids };
  if (ids.length === 0) delete result[group];
  return result;
}

/**
 * The choices with a removed product back in its place among the others of `before`, the group as
 * it was. It is the one in use again if it was; if not, the one in use now stays.
 */
export function putBack(choices: Choices, group: Group, id: ChosenId, before: ChosenId[]): Choices {
  const now = choices[group] ?? [];
  const ids = before.filter((other) => other === id || now.includes(other));
  const first = before[0] === id ? id : (now[0] ?? id);
  return withGroup(choices, group, [first, ...ids.filter((other) => other !== first)]);
}

/** The product to dose with for each purpose: the owner's one in use, or else the default. */
export function chosenProducts(choices: Choices = loadChoices()): Record<Purpose, ChosenId> {
  const result: Record<Purpose, ChosenId> = { ...defaultProducts };
  for (const group of correctionGroups) {
    const id = choices[group]?.[0];
    if (id) for (const purpose of productGroups[group]) result[purpose] = id;
  }
  return result;
}
