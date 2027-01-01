import type { ComponentChildren } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { goBackOver, openScreen } from './back.ts';
import { Confirm } from './confirm.tsx';
import { catalogue } from './dosing/catalogue.ts';
import { isCatalogueId, typeOf, type ChosenId } from './dosing/dose.ts';
import { products } from './dosing/products.ts';
import { useHeader } from './frame.tsx';
import { useLanguage, useMessages, type Language } from './i18n.tsx';
import { formatNumber } from './numbers.ts';
import { poolMessages } from './pool.messages.ts';
import { loadPoolList } from './pool.storage.ts';
import { productsMessages } from './products.messages.ts';
import { ActionRow, type RowIcon } from './row-link.tsx';
import {
  correctionGroups,
  defaultOf,
  dropOwnList,
  groups,
  inUse,
  isGuideGroup,
  loadChoices,
  loadOwnChoices,
  loadSharedChoices,
  productsOf,
  putBack,
  saveChoices,
  saveSharedChoices,
  startOwnList,
  withGroup,
  type Choices,
  type CorrectionGroup,
  type Group,
} from './products.storage.ts';

/** A real product goes by brand and label name, the same in every language. */
function nameOf(id: ChosenId, language: Language): string {
  if (!isCatalogueId(id)) return products[id].names[language];
  const { brand, name } = catalogue[id];
  return `${brand} ${name}`;
}

function StrengthText({ id }: { id: ChosenId }) {
  const { language } = useLanguage();
  const text = useMessages(productsMessages);
  const { strength } = isCatalogueId(id) ? catalogue[id] : products[id];
  // Algaecides and flocculants have no type here.
  const type = typeOf(id);
  const chlorine = type && products[type].purposes.includes('chlorine');
  const label = chlorine ? text.chlorineStrength : text.strength;
  if (!strength) return <>{label(text.unpublished)}</>;
  const { min, max } = strength;
  const low = formatNumber(min, language);
  if (max === undefined) return <>{label(text.atLeast(`${low}%`))}</>;
  if (min !== max) return <>{label(`${low}–${formatNumber(max, language)}%`)}</>;
  // The reference gives the `P-CAL` figure as an estimate.
  return <>{label(id === 'P-CAL' ? text.about(`${low}%`) : `${low}%`)}</>;
}

/** Label names are Portuguese in both languages. */
function Name({ id }: { id: ChosenId }) {
  const { language } = useLanguage();
  return <span lang={isCatalogueId(id) ? 'pt-BR' : undefined}>{nameOf(id, language)}</span>;
}

/**
 * The choices of the shared list, or of the list the chosen pool uses, and a way to change them
 * that saves them too.
 */
function useChoices(shared: boolean) {
  const load = shared ? loadSharedChoices : loadChoices;
  const [choices, setChoices] = useState(load);
  function change(next: Choices) {
    setChoices(next);
    (shared ? saveSharedChoices : saveChoices)(next);
  }
  /** Reads again, after the chosen pool has moved to another list. */
  const reload = () => setChoices(load());
  return [choices, change, reload] as const;
}

/**
 * Which list is shown for the chosen pool, and the way to move it to the other one. Nothing with one
 * pool on the shared list. `onSwitch` is called once the pool has moved.
 */
function PoolListChoice({ onSwitch }: { onSwitch: () => void }) {
  const text = useMessages(productsMessages);
  const { defaultName } = useMessages(poolMessages);
  const [asking, setAsking] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { current, pools } = loadPoolList();
  const own = loadOwnChoices() !== undefined;
  if (pools.length < 2 && !own) return null;
  const name = pools.find(({ id }) => id === current)?.name ?? defaultName;

  function useShared() {
    // The question is gone: keep the keyboard on the button that asked it.
    buttonRef.current?.focus();
    setAsking(false);
    dropOwnList();
    onSwitch();
  }

  return (
    <div class="pool-list">
      <p id="pool-list">{own ? text.ownList(name) : text.sharedList(name)}</p>
      <button
        type="button"
        ref={buttonRef}
        aria-describedby="pool-list"
        onClick={() => {
          if (own) setAsking(true);
          else {
            startOwnList();
            onSwitch();
          }
        }}
      >
        {own ? text.useShared : text.useOwn}
      </button>
      {asking && (
        <Confirm
          question={text.discardQuestion(name)}
          yes={text.discard}
          no={text.keepList}
          onYes={useShared}
          onNo={() => setAsking(false)}
        />
      )}
    </div>
  );
}

/** The last product removed, and its group as it was, so that it can be put back. */
interface Removal {
  group: Group;
  id: ChosenId;
  before: ChosenId[];
}

/**
 * What the owner has added: the shared list, or with `onBack` the list the chosen pool uses, on a
 * page of its own. `onAdd` starts adding one, for a purpose when given one.
 */
export function ProductsScreen({
  onAdd,
  onBack,
}: {
  onAdd: (group?: Group) => void;
  onBack?: () => void;
}) {
  const shared = !onBack;
  const { language } = useLanguage();
  const text = useMessages(productsMessages);
  const [choices, change, reload] = useChoices(shared);
  const [removal, setRemoval] = useState<Removal>();
  const [restored, setRestored] = useState<ChosenId>();
  const undoRef = useRef<HTMLButtonElement>(null);
  const restoredRef = useRef<HTMLButtonElement>(null);
  useHeader({ title: text.title, onBack, forPool: !shared });
  // The screen left may have been scrolled.
  useLayoutEffect(() => window.scrollTo(0, 0), []);

  // The button pressed is gone: keep the keyboard next to where it was.
  useLayoutEffect(() => undoRef.current?.focus(), [removal]);
  useLayoutEffect(() => restoredRef.current?.focus(), [restored]);

  function remove(group: Group, id: ChosenId) {
    const before = choices[group] ?? [];
    change(
      withGroup(
        choices,
        group,
        before.filter((other) => other !== id),
      ),
    );
    setRemoval({ group, id, before });
    setRestored(undefined);
  }

  function undo({ group, id, before }: Removal) {
    change(putBack(choices, group, id, before));
    setRemoval(undefined);
    setRestored(id);
  }

  /** In the order of `productsOf`, so that changing the one in use moves nothing. */
  function added(group: Group) {
    return productsOf(group).filter((id) => choices[group]?.includes(id));
  }

  function item(group: Group, id: ChosenId, choice: boolean) {
    const used = choices[group]?.[0] === id;
    return (
      <li key={id}>
        {choice ? (
          <label class="shelf-product">
            <input
              type="radio"
              name={`in-use-${group}`}
              checked={used}
              onChange={() => change(inUse(choices, id))}
            />
            <span>
              <Name id={id} />
              {used && <small>{text.inUse}</small>}
            </span>
          </label>
        ) : (
          <span class="shelf-product">
            <Name id={id} />
          </span>
        )}
        <button
          type="button"
          class="icon-button"
          aria-label={text.remove(nameOf(id, language))}
          title={text.remove(nameOf(id, language))}
          ref={restored === id ? restoredRef : undefined}
          onClick={() => remove(group, id)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </li>
    );
  }

  function undoOffer(of: readonly Group[]) {
    if (!removal || !of.includes(removal.group)) return null;
    return (
      <div class="undo">
        <p id="removed">{text.removed(nameOf(removal.id, language))}</p>
        <button
          type="button"
          ref={undoRef}
          aria-describedby="removed"
          onClick={() => undo(removal)}
        >
          {text.undo}
        </button>
      </div>
    );
  }

  function purpose(group: CorrectionGroup) {
    const ids = added(group);
    const title = `shelf-${group}`;
    return (
      <section class="shelf" key={group} aria-labelledby={title}>
        <h2 id={title}>{text.groups[group]}</h2>
        {ids.length > 0 ? (
          <ul>{ids.map((id) => item(group, id, ids.length > 1))}</ul>
        ) : (
          <ActionRow icon="add" class="shelf-default" onClick={() => onAdd(group)}>
            {text.defaultChoice(products[defaultOf(group)].names[language])}
            <span class="visually-hidden">. {text.addFor(text.groups[group])}</span>
          </ActionRow>
        )}
        {undoOffer([group])}
      </section>
    );
  }

  const guides = groups.filter(isGuideGroup);
  const extras = guides.flatMap((group) => added(group).map((id) => item(group, id, false)));

  return (
    <div class="products">
      <p>{text.intro}</p>
      {!shared && (
        <PoolListChoice
          onSwitch={() => {
            reload();
            // What was removed was from the other list.
            setRemoval(undefined);
            setRestored(undefined);
          }}
        />
      )}

      {correctionGroups.map(purpose)}

      <section class="shelf" aria-labelledby="shelf-green-water">
        <h2 id="shelf-green-water">{text.greenWater}</h2>
        <p class="hint">{text.guideOnly}</p>
        {extras.length > 0 ? <ul>{extras}</ul> : <p>{text.noGreenWater}</p>}
        {undoOffer(guides)}
      </section>

      <div class="actions">
        <button type="button" class="primary" onClick={() => onAdd()}>
          {text.add}
        </button>
      </div>
    </div>
  );
}

/** The brand of a real product; `null` for a generic type, offered under "Other brand". */
function brandOf(id: ChosenId): string | null {
  return isCatalogueId(id) ? catalogue[id].brand : null;
}

/**
 * Adds a product in three questions: purpose, brand and product, each one a step of the history.
 * With a `group` the purpose is known, and the brand is asked first.
 */
export function AddProductScreen({
  group: start,
  shared,
  onBack,
}: {
  group?: Group;
  /** Whether it adds to the shared list, not to the chosen pool's. */
  shared: boolean;
  onBack: () => void;
}) {
  const text = useMessages(productsMessages);
  const [choices] = useState(shared ? loadSharedChoices : loadChoices);
  const [group, setGroup] = useState(start);
  const [brand, setBrand] = useState<string | null>();
  const titleRef = useRef<HTMLHeadingElement>(null);
  useHeader({ title: text.add, onBack });

  // Each step starts at the top, and moving the focus to its title has a screen reader announce it.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    titleRef.current?.focus({ preventScroll: true });
  }, [group, brand]);

  /** What is left to add for a purpose. */
  function available(of: Group) {
    return productsOf(of).filter((id) => !choices[of]?.includes(id));
  }

  function pick(of: Group, id: ChosenId) {
    // This screen, and the steps opened over it.
    const steps = 1 + (start ? 0 : 1) + 1;
    // Added last, so the product in use stays the same. A second tap finds nothing to leave.
    if (goBackOver(steps)) {
      const save = shared ? saveSharedChoices : saveChoices;
      save(withGroup(choices, of, [...(choices[of] ?? []), id]));
    }
  }

  function step(title: string, chosen: string | undefined, options: ComponentChildren) {
    return (
      <div class="products">
        <h2 ref={titleRef} tabIndex={-1} aria-describedby={chosen ? 'chosen' : undefined}>
          {title}
        </h2>
        {chosen && (
          <p class="hint" id="chosen">
            {chosen}
          </p>
        )}
        {group && isGuideGroup(group) && <p class="hint">{text.guideOnly}</p>}
        <ul class="options">{options}</ul>
      </div>
    );
  }

  /** With an `icon`, the answer opens the next question; without one, it adds the product. */
  function option(key: string, onClick: () => void, children: ComponentChildren, icon?: RowIcon) {
    return (
      <li key={key}>
        {icon ? (
          <ActionRow icon={icon} onClick={onClick}>
            {children}
          </ActionRow>
        ) : (
          <button type="button" class="product-option" onClick={onClick}>
            {children}
          </button>
        )}
      </li>
    );
  }

  if (!group) {
    const open = groups.filter((of) => available(of).length > 0);
    if (open.length === 0) return step(text.allAdded, undefined, null);
    return step(
      text.askPurpose,
      undefined,
      open.map((of) =>
        option(
          of,
          () =>
            openScreen(
              () => setGroup(of),
              () => setGroup(undefined),
            ),
          text.groups[of],
          'products',
        ),
      ),
    );
  }

  if (brand === undefined) {
    const found = [...new Set(available(group).map(brandOf))];
    // The generic types lead `productsOf`, but "Other brand" comes after the brands.
    const brands = [...found.filter((of) => of !== null), ...found.filter((of) => of === null)];
    return step(
      text.askBrand,
      text.groups[group],
      brands.map((of) =>
        option(
          of ?? '',
          () =>
            openScreen(
              () => setBrand(of),
              () => setBrand(undefined),
            ),
          of ?? text.otherBrand,
          'brand',
        ),
      ),
    );
  }

  return step(
    text.askProduct,
    `${text.groups[group]} · ${brand ?? text.otherBrand}`,
    available(group)
      .filter((id) => brandOf(id) === brand)
      .map((id) =>
        option(
          id,
          () => pick(group, id),
          <>
            <Name id={id} />
            <small>
              <StrengthText id={id} />
            </small>
          </>,
        ),
      ),
  );
}
