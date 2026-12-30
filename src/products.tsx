import { useState } from 'preact/hooks';
import { products, type ProductId } from './dosing/products.ts';
import { useHeader } from './frame.tsx';
import { useLanguage, useMessages } from './i18n.tsx';
import { productsMessages } from './products.messages.ts';
import {
  defaultOf,
  groups,
  loadChoices,
  productsOf,
  saveChoices,
  type Group,
} from './products.storage.ts';

function StrengthText({ id }: { id: ProductId }) {
  const text = useMessages(productsMessages);
  const { strength, purposes } = products[id];
  const label = purposes.includes('chlorine') ? text.chlorineStrength : text.strength;
  if (!strength) return <>{label(text.unpublished)}</>;
  const { min, max } = strength;
  if (max === undefined) return <>{label(text.atLeast(`${min}%`))}</>;
  if (min !== max) return <>{label(`${min}–${max}%`)}</>;
  // The reference gives the `P-CAL` figure as an estimate.
  return <>{label(id === 'P-CAL' ? text.about(`${min}%`) : `${min}%`)}</>;
}

export function ProductsScreen({ onBack }: { onBack: () => void }) {
  const { language } = useLanguage();
  const text = useMessages(productsMessages);
  const [choices, setChoices] = useState(loadChoices);
  const [openGroup, setOpenGroup] = useState<Group>();
  useHeader({ title: text.title, onBack });

  function choose(group: Group, id: ProductId | undefined) {
    const next = { ...choices };
    if (id) next[group] = id;
    else delete next[group];
    setChoices(next);
    saveChoices(next);
  }

  return (
    <div class="products">
      <p>{text.intro}</p>

      {groups.map((group) => {
        const chosen = choices[group];
        const fallback = text.defaultChoice(products[defaultOf(group)].names[language]);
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
                <span class="group-choice">
                  {chosen ? products[chosen].names[language] : fallback}
                </span>
              </button>
            </h2>
            <fieldset id={panel} hidden={!open}>
              <legend class="visually-hidden">{text.groups[group]}</legend>
              <label>
                <input
                  type="radio"
                  name={group}
                  checked={!chosen}
                  onChange={() => choose(group, undefined)}
                />
                <span>{fallback}</span>
              </label>
              {productsOf(group).map((id) => (
                <label key={id}>
                  <input
                    type="radio"
                    name={group}
                    checked={chosen === id}
                    onChange={() => choose(group, id)}
                  />
                  <span>
                    {products[id].names[language]}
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
