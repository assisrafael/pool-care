import { useState } from 'preact/hooks';
import { products, type ProductId } from './dosing/products.ts';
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

/** The way from the home screen to the products screen. */
export function ProductsLink({ onOpen }: { onOpen: () => void }) {
  const text = useMessages(productsMessages);
  return (
    <div class="actions">
      <button type="button" onClick={onOpen}>
        {text.open}
      </button>
    </div>
  );
}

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

  function choose(group: Group, id: ProductId | undefined) {
    const next = { ...choices };
    if (id) next[group] = id;
    else delete next[group];
    setChoices(next);
    saveChoices(next);
  }

  return (
    <div class="products">
      <h2>{text.title}</h2>
      <p>{text.intro}</p>

      {groups.map((group) => {
        const chosen = choices[group];
        const fallback = products[defaultOf(group)].names[language];
        return (
          <fieldset key={group}>
            <legend>{text.groups[group]}</legend>
            <label>
              <input
                type="radio"
                name={group}
                checked={!chosen}
                onChange={() => choose(group, undefined)}
              />
              {text.noChoice(fallback)}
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
            {!chosen && <p class="hint">{text.usingDefault(fallback)}</p>}
          </fieldset>
        );
      })}

      <div class="actions">
        <button type="button" onClick={onBack}>
          {text.back}
        </button>
      </div>
    </div>
  );
}
