// The test results entered at the poolside, one screen at a time, and the plan of `src/dosing/`.
// Nothing here is saved.
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Dial, dialReadings, type DialReading } from './dial.tsx';
import { dosePlan, type InputError } from './dosing/plan.ts';
import { poolVolume, type Pool } from './dosing/volume.ts';
import { frameMessages } from './frame.messages.ts';
import { useProgress } from './frame.tsx';
import { useLanguage, useMessages, type Language } from './i18n.tsx';
import { parseNumber, translateNumber } from './numbers.ts';
import { chosenProducts } from './products.storage.ts';
import { PlanView } from './readings-plan.tsx';
import { readingsMessages } from './readings.messages.ts';

const steps = ['freeChlorine', 'ph', 'alkalinity', 'others'] as const;
const ALKALINITY_STEP = steps.indexOf('alkalinity');

const fields = ['cya', 'hardness', 'fillHardness'] as const;
type Field = (typeof fields)[number];
type Values = Record<Field, string>;

const empty: Values = { cya: '', hardness: '', fillHardness: '' };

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
  const frameText = useMessages(frameMessages);
  // A reading counts once its screen is left with "continue", the only way to the next one.
  const [step, setStep] = useState(0);
  const [dials, setDials] = useState<Record<DialReading, number>>(() => ({
    freeChlorine: dialReadings.freeChlorine.start,
    ph: dialReadings.ph.start,
    alkalinity: dialReadings.alkalinity.start,
  }));
  const [skipped, setSkipped] = useState(false);
  const [typed, setTyped] = useState(() => ({ language, values: empty }));
  const [acidPart, setAcidPart] = useState(false);
  const [shock, setShock] = useState(false);
  // Messages appear from the first try, then follow what is typed. The plan shows only for the
  // values it was asked for: any change, or leaving the screen, takes it away.
  const [tried, setTried] = useState(false);
  const [asked, setAsked] = useState(0);
  const [shown, setShown] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const planRef = useRef<HTMLElement>(null);

  const current = steps[step]!;
  const values = translate(typed.values, typed.language, language);
  const number = (field: Field) => read(values[field], language);

  const { freeChlorine, ph } = dials;
  const alkalinity = skipped ? undefined : dials.alkalinity;
  const hardness = number('hardness');
  // Asked only when the answer changes the plan.
  const asksFill = hardness !== undefined && hardness > 400;
  // Without alkalinity the part was of the pH reducer (`R-14`).
  const asksAcidPart = ph < 7.2 && (alkalinity === undefined || alkalinity > 120);

  const fillHardness = asksFill ? number('fillHardness') : undefined;
  const result = dosePlan({
    // A saved pool always has a volume.
    volume: poolVolume(pool)!,
    readings: {
      freeChlorine,
      ph,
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

  useProgress(step, steps.length, skipped ? ALKALINITY_STEP : undefined);

  // Moving the focus to the title has a screen reader announce the new screen.
  useLayoutEffect(() => {
    titleRef.current?.focus();
  }, [step, skipped]);

  useLayoutEffect(() => {
    if (asked) planRef.current?.focus();
  }, [asked]);

  function goTo(next: number) {
    setShown(false);
    setStep(next);
  }

  function submit(event: Event) {
    event.preventDefault();
    if (current !== 'others') {
      // An impossible value stays on its screen, where the dial says what is wrong.
      if (current === 'alkalinity' && skipped) goTo(step + 1);
      else if (Number.isNaN(dials[current])) {
        (event.currentTarget as HTMLFormElement).querySelector('input')!.focus();
      } else goTo(step + 1);
      return;
    }
    setTried(true);
    setShown(result.ok);
    if (result.ok) setAsked(asked + 1);
    else {
      const first = fields.find((field) => problems[field]);
      if (first) document.getElementById(`reading-${first}`)?.focus();
    }
  }

  function dial(reading: DialReading) {
    return (
      <Dial
        reading={reading}
        value={dials[reading]}
        onChange={(value) => setDials((before) => ({ ...before, [reading]: value }))}
      />
    );
  }

  function field(name: Field) {
    const reason = tried ? problems[name] : undefined;
    return (
      <div class="field">
        <label for={`reading-${name}`}>{text.optional(text.fields[name])}</label>
        <input
          id={`reading-${name}`}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          maxLength={12}
          value={values[name]}
          aria-invalid={reason ? 'true' : undefined}
          aria-describedby={reason ? `reading-${name}-error` : undefined}
          onInput={(event) => {
            setShown(false);
            setTyped({ language, values: { ...values, [name]: event.currentTarget.value } });
          }}
        />
        {reason && reason !== 'notPositive' && (
          <p class="error" id={`reading-${name}-error`}>
            {text.errors[reason]}
          </p>
        )}
      </div>
    );
  }

  return (
    <div class="readings">
      {/* A new form for each step, so nothing typed or focused carries over. */}
      <form key={current} noValidate onSubmit={submit}>
        <h2 ref={titleRef} tabIndex={-1}>
          <span class="step-count">{frameText.step(step + 1, steps.length)} </span>
          {text.titles[current]}
        </h2>
        {step === 0 && <p>{text.intro}</p>}

        {(current === 'freeChlorine' || current === 'ph') && dial(current)}

        {current === 'alkalinity' &&
          (skipped ? (
            <>
              <p class="skipped-value">{text.skipped}</p>
              <div class="actions">
                <button
                  type="button"
                  onClick={() => {
                    if (Number.isNaN(dials.alkalinity)) {
                      setDials({ ...dials, alkalinity: dialReadings.alkalinity.start });
                    }
                    setSkipped(false);
                  }}
                >
                  {text.enterValue}
                </button>
              </div>
            </>
          ) : (
            dial(current)
          ))}

        {current === 'others' && (
          <>
            {skipped && <p class="skipped-value">{text.skipped}</p>}
            {field('cya')}
            {field('hardness')}
            {asksFill && field('fillHardness')}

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
          </>
        )}

        <button
          type="submit"
          class="primary next"
          // The second click of a double click would confirm a screen not yet looked at.
          onClick={(event) => {
            if (event.detail > 1) event.preventDefault();
          }}
        >
          {current === 'others' ? text.submit : text.next}
        </button>

        <div class="actions">
          {current === 'alkalinity' && !skipped && (
            <button
              type="button"
              class="skip"
              onClick={() => {
                setSkipped(true);
                goTo(step + 1);
              }}
            >
              {text.skip}
            </button>
          )}
          {step > 0 && (
            <button type="button" onClick={() => goTo(step - 1)}>
              {text.back}
            </button>
          )}
          <button type="button" onClick={onBack}>
            {text.home}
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
