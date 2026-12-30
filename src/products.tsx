import { useState } from 'preact/hooks';
import { catalogue } from './dosing/catalogue.ts';
import { isCatalogueId, typeOf, type ChosenId } from './dosing/dose.ts';
import { products } from './dosing/products.ts';
import { useHeader } from './frame.tsx';
import { useLanguage, useMessages, type Language } from './i18n.tsx';
import { formatNumber } from './numbers.ts';
import { productsMessages } from './products.messages.ts';
import {
  defaultOf,
  groups,
  isGuideGroup,
  loadChoices,
  productsOf,
  saveChoices,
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

export function ProductsScreen({ onBack }: { onBack: () => void }) {
  const { language } = useLanguage();
  const text = useMessages(productsMessages);
  const [choices, setChoices] = useState(loadChoices);
  const [openGroup, setOpenGroup] = useState<Group>();
  useHeader({ title: text.title, onBack });

  function tick(group: Group, id: ChosenId, ticked: boolean) {
    const before = choices[group] ?? [];
    // A new tick goes last, so the product in use stays the same.
    const ids = ticked ? [...before, id] : before.filter((other) => other !== id);
    const next = { ...choices, [group]: ids };
    if (ids.length === 0) delete next[group];
    setChoices(next);
    saveChoices(next);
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
      <p>{text.intro}</p>

      {groups.map((group) => {
        const open = openGroup === group;
        const panel = `products-${group}`;
        return (
          <section class="product-group" key={group}>
            <h2>
              <button
                type="button"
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
                    {/* Label names are Portuguese in both languages. */}
                    <span lang={isCatalogueId(id) ? 'pt-BR' : undefined}>
                      {nameOf(id, language)}
                    </span>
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
