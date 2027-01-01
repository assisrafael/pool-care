import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { clockText } from './clock.ts';
import { Confirm } from './confirm.tsx';
import { catalogue } from './dosing/catalogue.ts';
import { isCatalogueId, unitOf, type ChosenId, type Dose } from './dosing/dose.ts';
import type { SafetyId, Step, Value } from './dosing/plan.ts';
import { defaultProducts, products } from './dosing/products.ts';
import { routineChlorine, type Routine } from './dosing/upkeep.ts';
import { useLanguage, useMessages, type Language } from './i18n.tsx';
import { recordRoutineAfterTest, routineAfterTest, type Amount } from './history.storage.ts';
import { formatNumber, parseNumber, toInputText } from './numbers.ts';
import { readingsMessages } from './readings.messages.ts';
import {
  markDone,
  recordAmount,
  retestAt,
  undoLastDone,
  type Done,
  type Treatment,
} from './treatment.storage.ts';

/** Grams and millilitres below 1,000, then kg and L with two decimals (docs/DOSING.md). */
export function amountText(
  { amount, unit }: NonNullable<Step['dose']>,
  language: Language,
): string {
  if (amount < 1000) return `${formatNumber(amount, language, 0)} ${unit}`;
  const large = (Math.round(amount / 10) / 100).toLocaleString(language, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${large} ${unit === 'g' ? 'kg' : 'L'}`;
}

/** A real product goes by brand and label name, the same in every language. */
export function ProductName({ id }: { id: ChosenId }) {
  const { language } = useLanguage();
  if (!isCatalogueId(id)) return <>{products[id].names[language]}</>;
  const { brand, name } = catalogue[id];
  // Label names are Portuguese in both languages.
  return (
    <span lang="pt-BR">
      {brand} {name}
    </span>
  );
}

/**
 * A step's warnings that are about its own product: a short line on the card for these two, and the
 * full text in the details for `SAFE-4`. The general ones are on the safety screen.
 */
const SHORT_LINES = ['SAFE-2', 'SAFE-3'] as const;
const IN_DETAILS: SafetyId = 'SAFE-4';

/** The second click of a double click would act on a button not yet looked at. */
const once = (action: () => void) => (event: MouseEvent) => {
  if (event.detail <= 1) action();
};

/** The amount recorded for a done step, typed or changed in place. */
function RecordedAmount({
  amount,
  unit,
  number,
  onSave,
}: {
  amount: Dose | undefined;
  unit: Dose['unit'];
  number: number;
  onSave: (amount: Dose) => void;
}) {
  const { language } = useLanguage();
  const text = useMessages(readingsMessages);
  const [typed, setTyped] = useState<string>();
  const [wrong, setWrong] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const editing = typed !== undefined;
  const wasEditing = useRef(editing);

  useLayoutEffect(() => {
    if (wasEditing.current === editing) return;
    wasEditing.current = editing;
    (editing ? inputRef : openRef).current?.focus();
  }, [editing]);

  function close() {
    setTyped(undefined);
    setWrong(false);
  }

  if (!editing) {
    return (
      <button
        type="button"
        ref={openRef}
        onClick={() => setTyped(amount ? toInputText(amount.amount, language) : '')}
      >
        {amount ? text.changeAmount : text.enterAmount}
      </button>
    );
  }
  const id = `amount-${number}`;
  return (
    <form
      class="field"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const value = parseNumber(typed, language);
        if (value === undefined || value < 1) {
          setWrong(true);
          inputRef.current?.focus();
          return;
        }
        onSave({ amount: value, unit });
        close();
      }}
    >
      <label for={id}>{text.amountField(unit)}</label>
      <input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        maxLength={12}
        value={typed}
        aria-invalid={wrong ? 'true' : undefined}
        aria-describedby={wrong ? `${id}-error` : undefined}
        onInput={(event) => setTyped(event.currentTarget.value)}
      />
      {wrong && (
        <p class="error" id={`${id}-error`}>
          {text.amountError}
        </p>
      )}
      <div class="actions">
        <button type="submit">{text.saveAmount}</button>
        <button type="button" onClick={close}>
          {text.cancel}
        </button>
      </div>
    </form>
  );
}

interface StepProps {
  step: Step;
  number: number;
  /** Set once the step is marked done. */
  done: Done | undefined;
  retest: number | undefined;
  onPick: (id: ChosenId) => void;
  /** Given to the next step only. */
  onMark: (() => void) | undefined;
  /** Given to the last step marked only. */
  onUndo: (() => void) | undefined;
  onAmount: (amount: Dose) => void;
}

function StepItem({ step, number, done, retest, onPick, onMark, onUndo, onAmount }: StepProps) {
  const { language } = useLanguage();
  const text = useMessages(readingsMessages);
  const { kind, product, catalogueId, way, options, dose, drain } = step;
  const used = catalogueId ?? product;
  const adds = kind !== 'wait' && kind !== 'drain';
  const isDone = done !== undefined;
  const statusRef = useRef<HTMLParagraphElement>(null);
  const markRef = useRef<HTMLButtonElement>(null);
  const wasDone = useRef(isDone);
  // The button pressed goes away, so the focus moves to what took its place.
  useLayoutEffect(() => {
    if (wasDone.current === isDone) return;
    wasDone.current = isDone;
    (isDone ? statusRef : markRef).current?.focus();
  }, [isDone]);
  const values = (list: Value[]) => list.map((value) => text.values[value]).join(', ');
  const amount = () => {
    if (kind === 'drain') {
      if (!drain) return text.drainUnknown;
      const percent = drain.share.toLocaleString(language, {
        style: 'percent',
        maximumFractionDigits: 0,
      });
      const cubicMetres = drain.volume.toLocaleString(language, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      });
      return text.drain(percent, cubicMetres);
    }
    return dose ? amountText(dose, language) : text.amountLater;
  };
  const wait = kind === 'drain' ? text.afterRefill : kind === 'wait' ? text.orNextDay : text.hours;

  // A condition for adding the product at all is not tucked away with the details.
  const condition = step.notes.filter((note) => note === 'onlyIfPhHigh');
  const notes = step.notes.filter((note) => note !== 'onlyIfPhHigh');

  const shortLines = SHORT_LINES.filter((id) => step.warnings.includes(id));
  const warning = step.warnings.includes(IN_DETAILS) ? text.warnings[IN_DETAILS] : undefined;

  // Once done, what was recorded takes the place of the suggestion.
  const shown = done && adds ? done.amount : dose;
  const words = done && adds ? text.notRecorded : amount();

  return (
    <li class={done && 'done'}>
      <p class="step-number">{text.stepNumber(number)}</p>
      <h3>{text.steps[kind]}</h3>
      {done && (
        <p class="done-status" ref={statusRef} tabIndex={-1}>
          <span aria-hidden="true">✓ </span>
          {text.doneAt(clockText(done.at, language))}
        </p>
      )}
      {kind !== 'wait' && (
        <dl>
          <dt class={done && adds ? undefined : 'visually-hidden'}>
            {done && adds ? text.recorded : text.amount}
          </dt>
          {/* Words in place of a number are set smaller. */}
          <dd class={shown ? 'amount' : 'amount words'}>
            {shown ? amountText(shown, language) : words}
          </dd>
        </dl>
      )}
      {done && adds && used && (
        <RecordedAmount
          amount={done.amount}
          unit={dose?.unit ?? unitOf(used)}
          number={number}
          onSave={onAmount}
        />
      )}
      {retest !== undefined && (
        <p class="retest-at">{text.retestAt(clockText(retest, language))}</p>
      )}
      <dl>
        {used && (
          <>
            <dt class="visually-hidden">{text.product}</dt>
            <dd>
              <ProductName id={used} />
              {way && <small>{text.ways[way]}</small>}
            </dd>
          </>
        )}
        <dt>{text.wait}</dt>
        <dd>{wait(step.waitHours)}</dd>
        <dt>{text.retest}</dt>
        <dd>{values(step.retest)}</dd>
        {step.retestNextDay && (
          <>
            <dt>{text.retestNextDay}</dt>
            <dd>{values(step.retestNextDay)}</dd>
          </>
        )}
      </dl>
      {options && !done && (
        <fieldset class="switch">
          <legend>{text.switchProduct}</legend>
          {options.map((id) => (
            <label key={id}>
              <input
                type="radio"
                name={`product-${number}`}
                checked={id === used}
                onChange={() => onPick(id)}
              />
              <span>
                <ProductName id={id} />
              </span>
            </label>
          ))}
        </fieldset>
      )}
      {kind === 'shock' && <p class="notice">{text.shockNoSwimming(step.waitHours)}</p>}
      {shortLines.map((id) => (
        <p key={id} class="step-warning">
          {text.shortWarnings[id]}
        </p>
      ))}
      {condition.map((note) => (
        <p key={note}>{text.notes[note]}</p>
      ))}
      {(notes.length > 0 || warning) && (
        <details>
          <summary>{warning ? text.detailsAndSafety : text.details}</summary>
          {notes.map((note) => (
            <p key={note}>{text.notes[note]}</p>
          ))}
          {warning && (
            <>
              <h4>{text.warningsTitle}</h4>
              <p>{warning}</p>
            </>
          )}
        </details>
      )}
      {onMark && (
        <button type="button" class="primary mark-done" ref={markRef} onClick={once(onMark)}>
          {text.markDone}
        </button>
      )}
      {onUndo && (
        <button type="button" class="undo-done" onClick={once(onUndo)}>
          {text.undo}
        </button>
      )}
    </li>
  );
}

function RoutineBody({ routine }: { routine: Extract<Routine, { kind: 'amount' | 'tablets' }> }) {
  const { language } = useLanguage();
  const text = useMessages(readingsMessages);
  const words = text.routine;
  if (routine.kind === 'amount') {
    return (
      <>
        <p class="amount">{amountText(routine.dose, language)}</p>
        <p>{routine.every ? words.every[routine.every] : words.frequencyNotSaid}</p>
      </>
    );
  }
  const { tablets, tabletGrams, lastsDays, heatedExtraPercent } = routine;
  return (
    <>
      <p class="amount">
        {formatNumber(tablets, language, 0)} <small>{words.tablets(tablets, tabletGrams)}</small>
      </p>
      <p>
        {lastsDays === undefined
          ? words.frequencyNotSaid
          : typeof lastsDays === 'number'
            ? words.lasts(lastsDays, lastsDays)
            : words.lasts(...lastsDays)}
      </p>
      <p>{words.feeder}</p>
      {heatedExtraPercent && <p>{words.heated(heatedExtraPercent)}</p>}
    </>
  );
}

/** "I added it": the amount, starting at the suggested one, and the button that records it. */
function RoutineForm({
  suggested,
  onSave,
}: {
  suggested: Amount;
  onSave: (amount: Amount) => void;
}) {
  const { language } = useLanguage();
  const text = useMessages(readingsMessages);
  const { unit } = suggested;
  const [typed, setTyped] = useState(() => toInputText(suggested.amount, language));
  const [wrong, setWrong] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <form
      class="field"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const value = parseNumber(typed, language);
        if (value === undefined || value < 1 || (unit === 'tablet' && !Number.isInteger(value))) {
          setWrong(true);
          inputRef.current?.focus();
          return;
        }
        onSave({ amount: value, unit });
      }}
    >
      <label for="routine-amount">
        {unit === 'tablet' ? text.routine.tabletsField : text.amountField(unit)}
      </label>
      <input
        ref={inputRef}
        id="routine-amount"
        type="text"
        inputMode={unit === 'tablet' ? 'numeric' : 'decimal'}
        autoComplete="off"
        maxLength={12}
        value={typed}
        aria-invalid={wrong ? 'true' : undefined}
        aria-describedby={wrong ? 'routine-amount-error' : undefined}
        onInput={(event) => setTyped(event.currentTarget.value)}
      />
      {wrong && (
        <p class="error" id="routine-amount-error">
          {unit === 'tablet' ? text.routine.tabletsError : text.amountError}
        </p>
      )}
      <button
        type="submit"
        class="mark-done"
        // The second click of a double click would record an amount not yet looked at.
        onClick={(event) => {
          if (event.detail > 1) event.preventDefault();
        }}
      >
        {text.routine.added}
      </button>
    </form>
  );
}

/**
 * The routine chlorine dose (`R-24`) of the chlorine in use, with its warnings, and the way to record
 * it. The link to the safety screen is left to the screen that shows it.
 */
export function RoutineChlorine({
  chlorine,
  volume,
  readings,
  recorded,
  onRecord,
}: {
  chlorine: ChosenId;
  volume: number;
  readings?: Parameters<typeof routineChlorine>[2];
  /** The amount already recorded for this dose, when it has been. */
  recorded: Amount | undefined;
  /** Saves the dose; false when it could not be. */
  onRecord: (amount: Amount) => boolean;
}) {
  const { language } = useLanguage();
  const text = useMessages(readingsMessages);
  const [saved, setSaved] = useState(recorded);
  const [failed, setFailed] = useState(false);
  // Holds even for a second submit that comes before the screen is drawn again.
  const recording = useRef(false);
  const savedRef = useRef<HTMLParagraphElement>(null);
  // The button pressed goes away, so the focus moves to what took its place.
  useLayoutEffect(() => {
    if (saved !== recorded) savedRef.current?.focus();
  }, [saved]);

  function record(amount: Amount) {
    if (recording.current) return;
    recording.current = onRecord(amount);
    setFailed(!recording.current);
    if (recording.current) setSaved(amount);
  }
  const routine = routineChlorine(chlorine, volume, readings);
  const dosed = routine.kind === 'amount' || routine.kind === 'tablets';

  return (
    <div class="card routine">
      <h3>{text.routine.title}</h3>
      <p>
        <ProductName id={chlorine} />
      </p>
      {routine.kind === 'none' && <p>{text.routine.none}</p>}
      {routine.kind === 'blocked' &&
        routine.reasons.map((reason) => (
          <p key={reason} class="step-warning">
            {text.routine.blocked[reason]}
          </p>
        ))}
      {dosed && (
        <>
          <RoutineBody routine={routine} />
          {SHORT_LINES.map((id) => (
            <p key={id} class="step-warning">
              {text.shortWarnings[id]}
            </p>
          ))}
          <details>
            <summary>{text.detailsAndSafety}</summary>
            <h4>{text.warningsTitle}</h4>
            <p>{text.warnings[IN_DETAILS]}</p>
          </details>
        </>
      )}
      {saved ? (
        <p class="done-status" ref={savedRef} tabIndex={-1}>
          <span aria-hidden="true">✓ </span>
          {text.routine.saved(
            saved.unit === 'tablet'
              ? text.routine.tabletCount(saved.amount)
              : amountText(saved, language),
          )}
        </p>
      ) : (
        dosed && (
          <>
            <RoutineForm
              suggested={
                routine.kind === 'amount'
                  ? routine.dose
                  : { amount: routine.tablets, unit: 'tablet' }
              }
              onSave={record}
            />
            {failed && (
              <p class="error" role="alert">
                {text.routine.notSaved}
              </p>
            )}
          </>
        )
      )}
    </div>
  );
}

interface PlanProps {
  treatment: Treatment;
  /** After a step is marked, unmarked or its amount recorded; already saved. */
  onChange: (treatment: Treatment) => void;
  onPick: (id: ChosenId) => void;
  onSafety: () => void;
  onDone: () => void;
  /** Opens the reading screens, for a new plan of the same treatment. */
  onRetest: () => void;
  /** Ends the treatment, once confirmed. */
  onEnd: () => void;
}

export function PlanView(props: PlanProps) {
  const { treatment, onChange, onPick, onSafety, onDone, onRetest, onEnd } = props;
  const { plan, input, done, earlier } = treatment;
  const text = useMessages(readingsMessages);
  const [ending, setEnding] = useState(false);
  const chlorine = input.products?.chlorine ?? defaultProducts.chlorine;
  const { test } = treatment;

  return (
    <>
      {plan.steps.length === 0 && <p class="nothing">{text.nothing}</p>}
      {/* This advice is given exactly when alkalinity was not measured (`R-14`). */}
      {plan.advice.includes('measureAlkalinity') && <p class="skipped-value">{text.skipped}</p>}
      {plan.advice.map((advice) => (
        <p key={advice}>{text.advice[advice]}</p>
      ))}
      {!plan.swimming && <p class="notice">{text.noSwimming}</p>}
      {/* A plan with nothing to do always comes from a test in the history. */}
      {plan.steps.length === 0 && test && (
        <RoutineChlorine
          chlorine={chlorine}
          volume={input.volume}
          readings={input.readings}
          recorded={routineAfterTest(test)}
          onRecord={(amount) => recordRoutineAfterTest(test, chlorine, amount)}
        />
      )}
      {plan.steps.length > 0 && (
        <>
          <ol>
            {plan.steps.map((step, index) => (
              <StepItem
                key={index}
                step={step}
                number={index + 1}
                done={done[index]}
                // A retest has been made since the earlier ones, which also stay done.
                retest={index < earlier ? undefined : retestAt(treatment, index)}
                onPick={onPick}
                onMark={index === done.length ? () => onChange(markDone(treatment)) : undefined}
                onUndo={
                  index === done.length - 1 && index >= earlier
                    ? () => onChange(undoLastDone(treatment))
                    : undefined
                }
                onAmount={(amount) => onChange(recordAmount(treatment, index, amount))}
              />
            ))}
          </ol>
          <div class="safety-note">
            <p>{text.retestAll}</p>
          </div>
          <button type="button" class="retest" onClick={once(onRetest)}>
            {text.retestOpen}
          </button>
        </>
      )}
      <p class="notice">{text.estimate}</p>
      <button type="button" class="safety-link" onClick={onSafety}>
        {text.warningsTitle}
      </button>
      {plan.steps.length > 0 && (
        <button type="button" class="end-treatment" onClick={() => setEnding(true)}>
          {text.end}
        </button>
      )}
      {ending && (
        <Confirm
          question={text.endQuestion}
          yes={text.end}
          no={text.keep}
          onYes={onEnd}
          onNo={() => setEnding(false)}
        />
      )}
      {/* While a step is waiting to be marked, its button is the main one. */}
      <button
        type="button"
        class={done.length < plan.steps.length ? 'finish' : 'primary finish'}
        onClick={onDone}
      >
        {text.leave}
      </button>
    </>
  );
}
