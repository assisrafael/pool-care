// The test results entered at the poolside, one screen at a time, and the plan of `src/dosing/`.
// Readings are saved once their plan is shown: in the history (`history.storage.ts`) and, with
// something to do, in the treatment (`treatment.storage.ts`).
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { goBack, openScreen } from './back.ts';
import { CheckValue, Dial, dialReadings, type DialReading } from './dial.tsx';
import { dosePlan, type InputError, type PlanInput } from './dosing/plan.ts';
import { poolVolume, type Pool } from './dosing/volume.ts';
import { useHeader, useProgress } from './frame.tsx';
import { recordTest } from './history.storage.ts';
import { newId } from './storage.ts';
import { useLanguage, useMessages, type Language } from './i18n.tsx';
import { parseNumber, translateNumber } from './numbers.ts';
import {
  chosenProducts,
  inUse,
  loadChoices,
  saveChoices,
  tickedProducts,
} from './products.storage.ts';
import { PlanView } from './readings-plan.tsx';
import { readingsMessages } from './readings.messages.ts';
import { SafetyWarnings } from './safety.tsx';
import {
  continueTreatment,
  endTreatment,
  keepTreatment,
  lastDoneWasPart,
  loadTreatment,
  reworkTreatment,
  type Treatment,
} from './treatment.storage.ts';

const steps = ['freeChlorine', 'ph', 'alkalinity', 'others'] as const;
const ALKALINITY_STEP = steps.indexOf('alkalinity');

const fields = ['cya', 'hardness', 'fillHardness'] as const;
type Field = (typeof fields)[number];
type Values = Record<Field, string>;

/** The highest plausible value of each field: above it, a warning asks to check it. */
const plausible: Record<Field, number> = { cya: 200, hardness: 1000, fillHardness: 1000 };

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
export function ReadingsLink({ primary, onOpen }: { primary: boolean; onOpen: () => void }) {
  const text = useMessages(readingsMessages);
  return (
    <div class="actions">
      <button type="button" class={primary ? 'primary' : undefined} onClick={onOpen}>
        {text.open}
      </button>
    </div>
  );
}

export function ReadingsScreen({
  pool,
  retest = false,
  initialShock = false,
  onClose,
  onDone,
  onRetest,
}: {
  pool: Pool;
  /** Set for new readings of the treatment in progress, whose plan the new one continues. */
  retest?: boolean;
  /** Whether the shock option starts ticked. */
  initialShock?: boolean;
  onClose: () => void;
  /** "Go to home", from a plan. */
  onDone: () => void;
  onRetest: () => void;
}) {
  const { language } = useLanguage();
  const text = useMessages(readingsMessages);
  // A reading counts once its screen is left with "continue", the only way to the next one.
  const [step, setStep] = useState(0);
  const [dials, setDials] = useState<Record<DialReading, number>>(() => ({
    freeChlorine: dialReadings.freeChlorine.start,
    ph: dialReadings.ph.start,
    alkalinity: dialReadings.alkalinity.start,
  }));
  const [skipped, setSkipped] = useState(false);
  const [typed, setTyped] = useState(() => ({ language, values: empty }));
  // The treatment as it was when the retest started, should its new plan end it and then change.
  const [before] = useState(() => (retest ? loadTreatment() : undefined));
  const [acidPart, setAcidPart] = useState(() => before !== undefined && lastDoneWasPart(before));
  const [shock, setShock] = useState(initialShock);
  // Messages appear from the first try, then follow what is typed.
  const [tried, setTried] = useState(false);
  // The plan is a screen of its own, over the last reading screen.
  const [planOpen, setPlanOpen] = useState(false);
  // The safety screen, over the plan. It is shown from here so the readings stay.
  const [safetyOpen, setSafetyOpen] = useState(false);
  // The ticked products, kept here so that a switch on the plan works the plan out again.
  const [choices, setChoices] = useState(loadChoices);
  // The plan as kept, with the steps marked done.
  const [treatment, setTreatment] = useState<Treatment>();
  // One test in the history for these readings, however often its plan is shown.
  const [testId] = useState(newId);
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
  const inputWith = (picked: typeof choices): PlanInput => ({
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
    products: chosenProducts(picked),
    ticked: tickedProducts(picked),
    indoor: pool.indoor === true,
    shock,
    afterAcidPart: asksAcidPart && acidPart,
  });
  const input = inputWith(choices);
  const result = dosePlan(input);
  const problems: Partial<Record<InputError['field'], InputError['reason']>> = result.ok
    ? {}
    : Object.fromEntries(result.errors.map(({ field, reason }) => [field, reason]));

  // Back goes one screen at a time, and from the first one leaves the readings.
  useHeader({
    title: safetyOpen ? text.warningsTitle : planOpen ? text.plan : undefined,
    onBack: goBack,
    // Like the safety screen opened from elsewhere, it only goes back.
    onClose: safetyOpen ? undefined : onClose,
    forPool: !safetyOpen,
  });
  useProgress(planOpen ? undefined : step, steps.length, skipped ? ALKALINITY_STEP : undefined);

  // The screen this one was opened from may have been scrolled.
  useLayoutEffect(() => window.scrollTo(0, 0), []);
  // Moving the focus to the new screen has a screen reader announce it.
  useLayoutEffect(() => {
    if (planOpen) {
      // The plan starts at the top, header included.
      window.scrollTo(0, 0);
      planRef.current?.focus({ preventScroll: true });
    } else titleRef.current?.focus();
  }, [step, skipped, planOpen, safetyOpen]);

  function nextStep() {
    openScreen(
      () => setStep(step + 1),
      () => setStep(step),
    );
  }

  function openSafety() {
    openScreen(
      () => setSafetyOpen(true),
      () => setSafetyOpen(false),
    );
  }

  function submit(event: Event) {
    event.preventDefault();
    if (current !== 'others') {
      // An impossible value stays on its screen, where the dial says what is wrong.
      if (current === 'alkalinity' && skipped) nextStep();
      else if (Number.isNaN(dials[current])) {
        (event.currentTarget as HTMLFormElement).querySelector('input')!.focus();
      } else nextStep();
      return;
    }
    setTried(true);
    if (result.ok) {
      openScreen(
        () => {
          setPlanOpen(true);
          recordTest(testId, input, result.plan.steps.length > 0);
          // Going back and returning with the same readings keeps the steps marked done.
          const kept = treatment && loadTreatment();
          const same = kept && JSON.stringify(kept.input) === JSON.stringify(input);
          const continued = retest ? (loadTreatment() ?? before) : undefined;
          setTreatment(
            same
              ? kept
              : continued
                ? continueTreatment(continued, input, result.plan, testId)
                : keepTreatment(input, result.plan, testId),
          );
        },
        () => setPlanOpen(false),
      );
    } else {
      const first = fields.find((field) => problems[field]);
      if (first) document.getElementById(`reading-${first}`)?.focus();
    }
  }

  function dial(reading: DialReading) {
    return (
      <Dial
        reading={reading}
        nameId="reading-name"
        value={dials[reading]}
        onChange={(value) => setDials((before) => ({ ...before, [reading]: value }))}
      />
    );
  }

  function field(name: Field) {
    const reason = tried ? problems[name] : undefined;
    // Nothing typed and text that is not a number are never above it.
    const implausible = (number(name) ?? 0) > plausible[name];
    const describedBy = [
      reason && `reading-${name}-error`,
      implausible && `reading-${name}-check`,
    ].filter(Boolean);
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
          aria-describedby={describedBy.join(' ') || undefined}
          onInput={(event) => {
            setTyped({ language, values: { ...values, [name]: event.currentTarget.value } });
          }}
        />
        {reason && reason !== 'notPositive' && (
          <p class="error" id={`reading-${name}-error`}>
            {text.errors[reason]}
          </p>
        )}
        <CheckValue id={`reading-${name}-check`} shown={implausible} />
      </div>
    );
  }

  if (safetyOpen) return <SafetyWarnings />;

  if (planOpen && treatment) {
    return (
      <div class="readings">
        <section class="plan" ref={planRef} tabIndex={-1} aria-label={text.plan}>
          <PlanView
            treatment={treatment}
            onChange={setTreatment}
            onPick={(id) => {
              const next = inUse(choices, id);
              setChoices(next);
              saveChoices(next);
              const reworked = reworkTreatment(treatment, inputWith(next));
              if (reworked) setTreatment(reworked);
            }}
            onSafety={openSafety}
            onDone={onDone}
            onRetest={onRetest}
            onEnd={() => {
              endTreatment();
              onClose();
            }}
          />
        </section>
      </div>
    );
  }

  return (
    <div class="readings">
      {/* A new form for each step, so nothing typed or focused carries over. */}
      <form key={current} noValidate onSubmit={submit}>
        <h2
          id="reading-name"
          class={current === 'others' ? undefined : 'reading-name'}
          ref={titleRef}
          tabIndex={-1}
        >
          {text.titles[current]}
        </h2>

        {(current === 'freeChlorine' || current === 'ph') && dial(current)}

        {current === 'alkalinity' &&
          (skipped ? (
            <>
              <p class="skipped-value">{text.skippedHere}</p>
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

        {current === 'alkalinity' && !skipped && (
          <div class="actions">
            <button
              type="button"
              class="skip"
              onClick={() => {
                setSkipped(true);
                nextStep();
              }}
            >
              {text.skip}
            </button>
          </div>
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
      </form>
    </div>
  );
}
