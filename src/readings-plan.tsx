import { useRef } from 'preact/hooks';
import type { Plan, Step, Value } from './dosing/plan.ts';
import { products } from './dosing/products.ts';
import { useLanguage, useMessages, type Language } from './i18n.tsx';
import { formatNumber } from './numbers.ts';
import { readingsMessages } from './readings.messages.ts';

/** Grams and millilitres below 1,000, then kg and L with two decimals (docs/DOSING.md). */
function amountText({ amount, unit }: NonNullable<Step['dose']>, language: Language): string {
  if (amount < 1000) return `${formatNumber(amount, language, 0)} ${unit}`;
  const large = (Math.round(amount / 10) / 100).toLocaleString(language, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${large} ${unit === 'g' ? 'kg' : 'L'}`;
}

function StepItem({ step, number }: { step: Step; number: number }) {
  const { language } = useLanguage();
  const text = useMessages(readingsMessages);
  const { kind, product, dose, drain } = step;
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

  return (
    <li>
      <div class="step-card">
        <div class="step-what">
          <p class="step-number">{text.stepNumber(number)}</p>
          <h3>{text.steps[kind]}</h3>
          <dl>
            {product && (
              <>
                <dt class="visually-hidden">{text.product}</dt>
                <dd>{products[product].names[language]}</dd>
              </>
            )}
            <dt>{text.wait}</dt>
            <dd>{wait(step.waitHours)}</dd>
          </dl>
        </div>
        {kind !== 'wait' && (
          <dl class="step-dose">
            <dt class="visually-hidden">{text.amount}</dt>
            {/* Words in place of a number are set smaller and take a row of their own. */}
            <dd class={dose ? 'amount' : 'amount words'}>{amount()}</dd>
          </dl>
        )}
      </div>
      {kind === 'shock' && <p class="notice">{text.shockNoSwimming(step.waitHours)}</p>}
      {condition.map((note) => (
        <p key={note}>{text.notes[note]}</p>
      ))}
      <details>
        <summary>{step.warnings.length > 0 ? text.detailsAndSafety : text.details}</summary>
        <dl>
          <dt>{text.retest}</dt>
          <dd>{values(step.retest)}</dd>
          {step.retestNextDay && (
            <>
              <dt>{text.retestNextDay}</dt>
              <dd>{values(step.retestNextDay)}</dd>
            </>
          )}
        </dl>
        {notes.map((note) => (
          <p key={note}>{text.notes[note]}</p>
        ))}
        {step.warnings.length > 0 && (
          <>
            <h4>{text.warningsTitle}</h4>
            <ul>
              {step.warnings.map((id) => (
                <li key={id}>{text.warnings[id]}</li>
              ))}
            </ul>
          </>
        )}
      </details>
    </li>
  );
}

export function PlanView({ plan }: { plan: Plan }) {
  const text = useMessages(readingsMessages);
  const listRef = useRef<HTMLOListElement>(null);
  const addsProduct = plan.steps.some((step) => step.product);

  function startFirstStep() {
    const first = listRef.current!.querySelector('li')!;
    const details = first.querySelector('details')!;
    details.open = true;
    details.querySelector('summary')!.focus({ preventScroll: true });
    first.scrollIntoView();
  }

  return (
    <>
      <p class="notice">{text.estimate}</p>
      {plan.steps.length === 0 && <p class="nothing">{text.nothing}</p>}
      {/* This advice is given exactly when alkalinity was not measured (`R-14`). */}
      {plan.advice.includes('measureAlkalinity') && <p class="skipped-value">{text.skipped}</p>}
      {plan.advice.map((advice) => (
        <p key={advice}>{text.advice[advice]}</p>
      ))}
      {!plan.swimming && <p class="notice">{text.noSwimming}</p>}
      {plan.steps.length > 0 && (
        <>
          <ol ref={listRef}>
            {plan.steps.map((step, index) => (
              <StepItem key={index} step={step} number={index + 1} />
            ))}
          </ol>
          <div class="safety-note">
            <p>{text.retestAll}</p>
            {addsProduct && <p>{text.warnings['SAFE-1']}</p>}
          </div>
          <button type="button" class="primary start" onClick={startFirstStep}>
            {text.start}
          </button>
        </>
      )}
    </>
  );
}
