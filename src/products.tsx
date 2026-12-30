import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { catalogue } from './dosing/catalogue.ts';
import { isCatalogueId, typeOf, type ChosenId } from './dosing/dose.ts';
import { products } from './dosing/products.ts';
import { useHeader } from './frame.tsx';
import { useLanguage, useMessages, type Language } from './i18n.tsx';
import { formatNumber } from './numbers.ts';
import { productsMessages } from './products.messages.ts';
import {
  correctionGroups,
  defaultOf,
  groups,
  inUse,
  isGuideGroup,
  loadChoices,
  productsOf,
  putBack,
  saveChoices,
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

/** The saved choices, and a way to change them that saves them too. */
function useChoices() {
  const [choices, setChoices] = useState(loadChoices);
  function change(next: Choices) {
    setChoices(next);
    saveChoices(next);
  }
  return [choices, change] as const;
}

/** The last product removed, and its group as it was, so that it can be put back. */
interface Removal {
  group: Group;
  id: ChosenId;
  before: ChosenId[];
}

/** What the owner has added. `onAdd` opens the list to add from, at a group when given one. */
export function ProductsScreen({
  onBack,
  onAdd,
}: {
  onBack: () => void;
  onAdd: (group?: Group) => void;
}) {
  const { language } = useLanguage();
  const text = useMessages(productsMessages);
  const [choices, change] = useChoices();
  const [removal, setRemoval] = useState<Removal>();
  const [restored, setRestored] = useState<ChosenId>();
  const undoRef = useRef<HTMLButtonElement>(null);
  const restoredRef = useRef<HTMLButtonElement>(null);
  useHeader({ title: text.title, onBack });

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

  /** In the order of the list to add from, so that changing the one in use moves nothing. */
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
          <button type="button" class="shelf-default" onClick={() => onAdd(group)}>
            {text.defaultChoice(products[defaultOf(group)].names[language])}
            <span class="visually-hidden">. {text.addFor(text.groups[group])}</span>
          </button>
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

/** Every product, to tick the ones to add; `group` starts open. */
export function AddProductScreen({ group: start, onBack }: { group?: Group; onBack: () => void }) {
  const { language } = useLanguage();
  const text = useMessages(productsMessages);
  const [choices, change] = useChoices();
  const [openGroup, setOpenGroup] = useState(start);
  const startRef = useRef<HTMLButtonElement>(null);
  useHeader({ title: text.add, onBack });
  // Brings the group asked for into view and has a screen reader announce it.
  useLayoutEffect(() => startRef.current?.focus(), []);

  function tick(group: Group, id: ChosenId, ticked: boolean) {
    const before = choices[group] ?? [];
    // A new tick goes last, so the product in use stays the same.
    const ids = ticked ? [...before, id] : before.filter((other) => other !== id);
    change(withGroup(choices, group, ids));
  }

  function summary(group: Group) {
    const [first, ...others] = choices[group] ?? [];
    if (first) {
      const name = nameOf(first, language);
      return others.length > 0 ? text.andMore(name, others.length) : name;
    }
    return isGuideGroup(group)
      ? text.noneTicked
      : text.defaultChoice(products[defaultOf(group)].names[language]);
  }

  return (
    <div class="products">
      <p>{text.addIntro}</p>

      {groups.map((group) => {
        const open = openGroup === group;
        const panel = `products-${group}`;
        return (
          <section class="product-group" key={group}>
            <h2>
              <button
                type="button"
                ref={group === start ? startRef : undefined}
                aria-expanded={open}
                aria-controls={panel}
                onClick={() => setOpenGroup(open ? undefined : group)}
              >
                <span class="group-name">{text.groups[group]}</span>
                <span class="group-choice">{summary(group)}</span>
              </button>
            </h2>
            <fieldset id={panel} hidden={!open}>
              <legend class="visually-hidden">{text.groups[group]}</legend>
              {isGuideGroup(group) && <p class="hint">{text.guideOnly}</p>}
              {productsOf(group).map((id) => (
                <label key={id}>
                  <input
                    type="checkbox"
                    checked={choices[group]?.includes(id) === true}
                    onChange={(event) => tick(group, id, event.currentTarget.checked)}
                  />
                  <span>
                    <Name id={id} />
                    <small>
                      <StrengthText id={id} />
                    </small>
                  </span>
                </label>
              ))}
            </fieldset>
          </section>
        );
      })}
    </div>
  );
}
