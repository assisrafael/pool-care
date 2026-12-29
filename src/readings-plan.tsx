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

function StepItem({ step }: { step: Step }) {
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

  return (
    <li>
      <h3>{text.steps[kind]}</h3>
      <dl>
        {product && (
          <>
            <dt>{text.product}</dt>
            <dd>{products[product].names[language]}</dd>
          </>
        )}
        {kind !== 'wait' && (
          <>
            <dt>{text.amount}</dt>
            <dd class="amount">{amount()}</dd>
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
      {kind === 'shock' && <p class="notice">{text.shockNoSwimming(step.waitHours)}</p>}
      {step.notes.map((note) => (
        <p key={note}>{text.notes[note]}</p>
      ))}
      {step.warnings.length > 0 && (
        <details open>
          <summary>{text.warningsTitle}</summary>
          <ul>
            {step.warnings.map((id) => (
              <li key={id}>{text.warnings[id]}</li>
            ))}
          </ul>
        </details>
      )}
    </li>
  );
}

export function PlanView({ plan }: { plan: Plan }) {
  const text = useMessages(readingsMessages);
  return (
    <>
      <p class="notice">{text.estimate}</p>
      {plan.steps.length === 0 && <p class="nothing">{text.nothing}</p>}
      {plan.advice.map((advice) => (
        <p key={advice}>{text.advice[advice]}</p>
      ))}
      {!plan.swimming && (
        <>
          <p class="notice">{text.noSwimming}</p>
          <p>{text.retestAll}</p>
        </>
      )}
      {plan.steps.length > 0 && (
        <ol>
          {plan.steps.map((step, index) => (
            <StepItem key={index} step={step} />
          ))}
        </ol>
      )}
    </>
  );
}
