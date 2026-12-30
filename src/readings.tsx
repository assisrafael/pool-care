// The test results typed at the poolside and the plan of `src/dosing/`. Nothing here is saved.
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { dosePlan, type InputError } from './dosing/plan.ts';
import { poolVolume, type Pool } from './dosing/volume.ts';
import { useLanguage, useMessages, type Language } from './i18n.tsx';
import { parseNumber, translateNumber } from './numbers.ts';
import { chosenProducts } from './products.storage.ts';
import { PlanView } from './readings-plan.tsx';
import { readingsMessages } from './readings.messages.ts';

const fields = ['freeChlorine', 'ph', 'alkalinity', 'cya', 'hardness', 'fillHardness'] as const;
type Field = (typeof fields)[number];
type Values = Record<Field, string>;

const optional: readonly Field[] = ['alkalinity', 'cya', 'hardness', 'fillHardness'];

const empty: Values = {
  freeChlorine: '',
  ph: '',
  alkalinity: '',
  cya: '',
  hardness: '',
  fillHardness: '',
};

function translate(values: Values, from: Language, to: Language): Values {
  const result = { ...values };
  for (const field of fields) result[field] = translateNumber(values[field], from, to);
  return result;
}

/** `undefined` when nothing is typed, `NaN` when the text is not a number. */
function read(text: string, language: Language): number | undefined {
  if (text.trim() === '') return undefined;
  return parseNumber(text, language) ?? Number.NaN;
}

/** The way from the home screen to the readings. */
export function ReadingsLink({ onOpen }: { onOpen: () => void }) {
  const text = useMessages(readingsMessages);
  return (
    <div class="actions">
      <button type="button" class="primary" onClick={onOpen}>
        {text.open}
      </button>
    </div>
  );
}

export function ReadingsScreen({ pool, onBack }: { pool: Pool; onBack: () => void }) {
  const { language } = useLanguage();
  const text = useMessages(readingsMessages);
  const [typed, setTyped] = useState(() => ({ language, values: empty }));
  const [acidPart, setAcidPart] = useState(false);
  const [shock, setShock] = useState(false);
  // Messages appear from the first try, then follow what is typed. The plan shows only for the
  // values it was asked for: any change takes it away.
  const [tried, setTried] = useState(false);
  const [asked, setAsked] = useState(0);
  const [shown, setShown] = useState(false);
  const planRef = useRef<HTMLElement>(null);

  const values = translate(typed.values, typed.language, language);
  const number = (field: Field) => read(values[field], language);

  const ph = number('ph');
  const alkalinity = number('alkalinity');
  const hardness = number('hardness');
  // Asked only when the answer changes the plan.
  const asksFill = hardness !== undefined && hardness > 400;
  // Without alkalinity the part was of the pH reducer (`R-14`).
  const asksAcidPart =
    ph !== undefined && ph < 7.2 && (alkalinity === undefined || alkalinity > 120);

  const fillHardness = asksFill ? number('fillHardness') : undefined;
  const result = dosePlan({
    // A saved pool always has a volume.
    volume: poolVolume(pool)!,
    readings: {
      // A missing required reading is reported by `dosePlan`.
      freeChlorine: number('freeChlorine')!,
      ph: ph!,
      ...(alkalinity !== undefined && { alkalinity }),
      ...(number('cya') !== undefined && { cya: number('cya')! }),
      ...(hardness !== undefined && { hardness }),
    },
    ...(fillHardness !== undefined && { fill: { hardness: fillHardness } }),
    products: chosenProducts(),
    shock,
    afterAcidPart: asksAcidPart && acidPart,
  });
  const problems: Partial<Record<InputError['field'], InputError['reason']>> = result.ok
    ? {}
    : Object.fromEntries(result.errors.map(({ field, reason }) => [field, reason]));

  useLayoutEffect(() => {
    if (asked) planRef.current?.focus();
  }, [asked]);

  function submit(event: Event) {
    event.preventDefault();
    setTried(true);
    setShown(result.ok);
    if (result.ok) setAsked(asked + 1);
    else {
      const first = fields.find((field) => problems[field]);
      if (first) document.getElementById(`reading-${first}`)?.focus();
    }
  }

  return (
    <div class="readings">
      <form noValidate onSubmit={submit}>
        <h2>{text.title}</h2>
        <p>{text.intro}</p>

        {fields.map((field) => {
          if (field === 'fillHardness' && !asksFill) return null;
          const reason = tried ? problems[field] : undefined;
          const label = text.fields[field];
          return (
            <div class="field" key={field}>
              <label for={`reading-${field}`}>
                {optional.includes(field) ? text.optional(label) : label}
              </label>
              <input
                id={`reading-${field}`}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                maxLength={12}
                value={values[field]}
                aria-invalid={reason ? 'true' : undefined}
                aria-describedby={reason ? `reading-${field}-error` : undefined}
                onInput={(event) => {
                  setShown(false);
                  setTyped({
                    language,
                    values: { ...values, [field]: event.currentTarget.value },
                  });
                }}
              />
              {reason && reason !== 'notPositive' && (
                <p class="error" id={`reading-${field}-error`}>
                  {text.errors[reason]}
                </p>
              )}
            </div>
          );
        })}

        {asksAcidPart && (
          <label class="check">
            <input
              type="checkbox"
              checked={acidPart}
              onChange={(event) => {
                setShown(false);
                setAcidPart(event.currentTarget.checked);
              }}
            />
            {alkalinity === undefined ? text.afterPhPart : text.afterAcidPart}
          </label>
        )}

        <label class="check">
          <input
            type="checkbox"
            checked={shock}
            aria-describedby="shock-hint"
            onChange={(event) => {
              setShown(false);
              setShock(event.currentTarget.checked);
            }}
          />
          {text.shock}
        </label>
        <p class="hint" id="shock-hint">
          {text.shockHint}
        </p>

        <div class="actions">
          <button type="submit" class="primary">
            {text.submit}
          </button>
          <button type="button" onClick={onBack}>
            {text.back}
          </button>
        </div>
      </form>

      {shown && result.ok && (
        <section class="plan" ref={planRef} tabIndex={-1} aria-labelledby="plan-title">
          <h2 id="plan-title">{text.plan}</h2>
          <PlanView plan={result.plan} />
        </section>
      )}
    </div>
  );
}
