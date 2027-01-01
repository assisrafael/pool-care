// How to recover a green pool: fixed text, so it needs no reading or connection. The owner may pick
// an algaecide and a flocculant to see their label amounts (docs/DOSING.md `R-17` and `R-18`).
import { useLayoutEffect, useState } from 'preact/hooks';
import { goBack } from './back.ts';
import { roundAmount } from './dosing/amounts.ts';
import { catalogue, type CatalogueId, type Figure } from './dosing/catalogue.ts';
import { isCatalogueId } from './dosing/dose.ts';
import { poolVolume, type Pool } from './dosing/volume.ts';
import { useHeader } from './frame.tsx';
import { guideMessages, type GuideProductId } from './guide.messages.ts';
import { loadPicks, savePicks } from './guide.storage.ts';
import { useLanguage, useMessages } from './i18n.tsx';
import { formatNumber } from './numbers.ts';
import { loadChoices, productsOf, type GuideGroup } from './products.storage.ts';
import { amountText } from './readings-plan.tsx';
import { readingsMessages } from './readings.messages.ts';
import { RowLink } from './row-link.tsx';

/** The way from the home screen to the guide. */
export function GuideLink({ onOpen }: { onOpen: () => void }) {
  const text = useMessages(guideMessages);
  return <RowLink icon="guide" title={text.open} line={text.when} onOpen={onOpen} />;
}

/** The steps of `text.steps` that dose the shock, the algaecide and the flocculant. */
const SHOCK_STEP = 3;
const ALGAECIDE_STEP = 6;
const FLOCCULANT_STEP = 7;

/** The label dose for a green pool: not the weekly one. Maintenance algaecides have none. */
function greenDose(id: CatalogueId) {
  for (const dose of catalogue[id].doses) {
    if (dose.kind === 'volume' && !dose.every) return dose;
  }
  return undefined;
}

/** The ticked products the guide can dose with, or all of them when none is ticked. */
export function offered(group: GuideGroup): GuideProductId[] {
  const usable = (ids: readonly string[]) =>
    ids.filter((id): id is GuideProductId => isCatalogueId(id) && greenDose(id) !== undefined);
  const ticked = usable(loadChoices()[group] ?? []);
  return ticked.length > 0 ? ticked : usable(productsOf(group));
}

/** A range is dosed at its upper end, which is also the headline figure where a label has one. */
const upper = (figure: Figure) => (typeof figure === 'number' ? figure : figure[1]);

function Picker({ group, volume }: { group: GuideGroup; volume: number }) {
  const { language } = useLanguage();
  const text = useMessages(guideMessages);
  const [picks, setPicks] = useState(loadPicks);
  const options = offered(group);
  // A pick that is no longer offered shows nothing.
  const id = options.find((option) => option === picks[group]);
  const dose = id && greenDose(id);
  const selectId = `guide-${group}`;

  function pick(value: string) {
    // The other picker saves too, so start from what is stored.
    const next = { ...loadPicks(), [group]: value };
    setPicks(next);
    savePicks(next);
  }

  const amount = (rate: number, unit: 'g' | 'mL') =>
    amountText({ amount: roundAmount(rate * volume), unit }, language);

  return (
    <div class="extra">
      {group === 'flocculant' && <p>{text.drainNeeded}</p>}
      <div class="field">
        <label for={selectId}>{text.pick[group]}</label>
        <select id={selectId} value={id ?? ''} onChange={(e) => pick(e.currentTarget.value)}>
          <option value="">{text.none}</option>
          {options.map((option) => (
            // Label names are Portuguese in both languages.
            <option key={option} value={option} lang="pt-BR">
              {`${catalogue[option].brand} ${catalogue[option].name}`}
            </option>
          ))}
        </select>
      </div>
      {id && dose && (
        <>
          <p class="amount">{amount(upper(dose.amount), dose.unit)}</p>
          <p class="hint">
            {text.labelDose(
              typeof dose.amount === 'number'
                ? formatNumber(dose.amount, language)
                : dose.amount.map((end) => formatNumber(end, language)).join('–'),
              dose.unit,
              formatNumber(volume, language, 1),
            )}
            {typeof dose.amount !== 'number' &&
              ` ${text.range(
                amount(dose.amount[0], dose.unit),
                amount(dose.amount[1], dose.unit),
              )}`}
          </p>
          {dose.phRaiserGrams && <p>{text.phRaiser(amount(dose.phRaiserGrams, 'g'))}</p>}
          {text.cautions[group].map((caution) => (
            <p key={caution}>{caution}</p>
          ))}
          {catalogue[id].copper && <p class="caution">{text.copper}</p>}
          <h3>{text.labelSteps}</h3>
          <ol>
            {text.productSteps[id].map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}

interface Props {
  pool: Pool;
  onCalculate: () => void;
  onSafety: () => void;
}

export function GuideScreen({ pool, onCalculate, onSafety }: Props) {
  // A saved pool always has a volume.
  const volume = poolVolume(pool)!;
  const text = useMessages(guideMessages);
  const { warningsTitle } = useMessages(readingsMessages);
  useHeader({ title: text.title, onBack: goBack, forPool: true });
  // Home may have been scrolled, with large text.
  useLayoutEffect(() => window.scrollTo(0, 0), []);

  return (
    <div class="guide">
      <button type="button" onClick={onSafety}>
        {warningsTitle}
      </button>
      <ol>
        {text.steps.map((step, index) => (
          <li key={step}>
            {step}
            {index === SHOCK_STEP && (
              <button type="button" class="primary" onClick={onCalculate}>
                {text.calculate}
              </button>
            )}
            {index === ALGAECIDE_STEP && <Picker group="algaecide" volume={volume} />}
            {index === FLOCCULANT_STEP && <Picker group="flocculant" volume={volume} />}
          </li>
        ))}
      </ol>
      <h2>{text.alwaysTitle}</h2>
      <ul>
        {text.always.map((warning) => (
          <li key={warning}>{warning}</li>
        ))}
      </ul>
    </div>
  );
}
