// The kept plan, opened from home without the readings it came from.
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { goBack, goHome } from './back.ts';
import { clockText } from './clock.ts';
import type { ChosenId } from './dosing/dose.ts';
import type { PlanInput } from './dosing/plan.ts';
import type { Purpose } from './dosing/products.ts';
import { useHeader } from './frame.tsx';
import { useLanguage, useMessages } from './i18n.tsx';
import { inUse, loadChoices, saveChoices } from './products.storage.ts';
import { amountText, PlanView } from './readings-plan.tsx';
import { readingsMessages } from './readings.messages.ts';
import {
  endTreatment,
  loadTreatment,
  retestAt,
  reworkTreatment,
  type Treatment,
} from './treatment.storage.ts';

/** The card on the home screen, shown while a treatment is in progress. */
export function TreatmentLink({ onOpen }: { onOpen: () => void }) {
  const { language } = useLanguage();
  const text = useMessages(readingsMessages);
  const treatment = loadTreatment();
  if (!treatment) return null;
  const step = treatment.plan.steps[treatment.done.length];
  const retest = retestAt(treatment, treatment.done.length - 1);
  const waiting = retest !== undefined && Date.now() < retest;
  return (
    <button type="button" class="card card-link treatment-link" onClick={onOpen}>
      <strong>{text.inProgress}</strong>
      <span>
        {step ? text.steps[step.kind] : text.allDone}
        {step?.dose && ` · ${amountText(step.dose, language)}`}
      </span>
      {waiting && <span>{text.retestAt(clockText(retest, language))}</span>}
    </button>
  );
}

/** The saved inputs with a product in use for every purpose it is ticked for. */
function switched(input: PlanInput, id: ChosenId): PlanInput {
  const picked = { ...input.products };
  for (const [purpose, ids] of Object.entries(input.ticked ?? {})) {
    if (ids.includes(id)) picked[purpose as Purpose] = id;
  }
  return { ...input, products: picked };
}

export function TreatmentScreen({ onSafety }: { onSafety: () => void }) {
  const text = useMessages(readingsMessages);
  const [treatment, setTreatment] = useState<Treatment | undefined>(loadTreatment);
  const ref = useRef<HTMLElement>(null);
  useHeader({ title: text.plan, onBack: goBack, onClose: goHome });
  // Home may have been scrolled. Moving the focus has a screen reader announce the plan.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    ref.current?.focus({ preventScroll: true });
  }, []);

  // Ended in another tab while the safety screen was open: the header still leads home.
  if (!treatment) return null;

  return (
    <div class="readings">
      <section class="plan" ref={ref} tabIndex={-1} aria-label={text.plan}>
        <PlanView
          treatment={treatment}
          onChange={setTreatment}
          onPick={(id) => {
            saveChoices(inUse(loadChoices(), id));
            const next = reworkTreatment(treatment, switched(treatment.input, id));
            if (next) setTreatment(next);
          }}
          onSafety={onSafety}
          onDone={goHome}
          onEnd={() => {
            endTreatment();
            goHome();
          }}
        />
      </section>
    </div>
  );
}
