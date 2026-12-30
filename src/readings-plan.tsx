import { useState } from 'preact/hooks';
import { Confirm } from './confirm.tsx';
import { catalogue } from './dosing/catalogue.ts';
import { isCatalogueId, type ChosenId } from './dosing/dose.ts';
import type { Plan, SafetyId, Step, Value } from './dosing/plan.ts';
import { products } from './dosing/products.ts';
import { useLanguage, useMessages, type Language } from './i18n.tsx';
import { formatNumber } from './numbers.ts';
import { readingsMessages } from './readings.messages.ts';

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
function ProductName({ id }: { id: ChosenId }) {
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

interface StepProps {
  step: Step;
  number: number;
  onPick: (id: ChosenId) => void;
}

function StepItem({ step, number, onPick }: StepProps) {
  const { language } = useLanguage();
  const text = useMessages(readingsMessages);
  const { kind, product, catalogueId, way, options, dose, drain } = step;
  const used = catalogueId ?? product;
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

  return (
    <li>
      <p class="step-number">{text.stepNumber(number)}</p>
      <h3>{text.steps[kind]}</h3>
      {kind !== 'wait' && (
        <dl>
          <dt class="visually-hidden">{text.amount}</dt>
          {/* Words in place of a number are set smaller. */}
          <dd class={dose ? 'amount' : 'amount words'}>{amount()}</dd>
        </dl>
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
      {options && (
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
    </li>
  );
}

interface PlanProps {
  plan: Plan;
  onPick: (id: ChosenId) => void;
  onSafety: () => void;
  onDone: () => void;
  /** Ends the treatment, once confirmed. */
  onEnd: () => void;
}

export function PlanView({ plan, onPick, onSafety, onDone, onEnd }: PlanProps) {
  const text = useMessages(readingsMessages);
  const [ending, setEnding] = useState(false);

  return (
    <>
      {plan.steps.length === 0 && <p class="nothing">{text.nothing}</p>}
      {/* This advice is given exactly when alkalinity was not measured (`R-14`). */}
      {plan.advice.includes('measureAlkalinity') && <p class="skipped-value">{text.skipped}</p>}
      {plan.advice.map((advice) => (
        <p key={advice}>{text.advice[advice]}</p>
      ))}
      {!plan.swimming && <p class="notice">{text.noSwimming}</p>}
      {plan.steps.length > 0 && (
        <>
          <ol>
            {plan.steps.map((step, index) => (
              <StepItem key={index} step={step} number={index + 1} onPick={onPick} />
            ))}
          </ol>
          <div class="safety-note">
            <p>{text.retestAll}</p>
          </div>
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
      <button type="button" class="primary finish" onClick={onDone}>
        {text.done}
      </button>
    </>
  );
}
