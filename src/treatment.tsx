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
import { amountText, PlanView, ProductName } from './readings-plan.tsx';
import { readingsMessages } from './readings.messages.ts';
import {
  endTreatment,
  loadTreatment,
  reworkTreatment,
  waitingUntil,
  type Treatment,
} from './treatment.storage.ts';

/** The card on the home screen, shown while a treatment is in progress. */
export function TreatmentCard({ treatment, onOpen }: { treatment: Treatment; onOpen: () => void }) {
  const { language } = useLanguage();
  const text = useMessages(readingsMessages);
  const step = treatment.plan.steps[treatment.done.length];
  const product = step?.catalogueId ?? step?.product;
  const retest = waitingUntil(treatment);
  return (
    <section class="card treatment-card" aria-labelledby="treatment-title">
      <h2 id="treatment-title">{text.inProgress}</h2>
      <p class="next-step">{step ? text.steps[step.kind] : text.allDone}</p>
      {(product || step?.dose) && (
        <p>
          {product && <ProductName id={product} />}
          {product && step?.dose && ' · '}
          {step?.dose && <strong>{amountText(step.dose, language)}</strong>}
        </p>
      )}
      {retest !== undefined && <p>{text.retestAt(clockText(retest, language))}</p>}
      <button type="button" class="primary" onClick={onOpen}>
        {text.continueTreatment}
      </button>
    </section>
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

export function TreatmentScreen({
  onSafety,
  onRetest,
  onClose,
}: {
  /** Leaves for the pool's page. It must keep its identity between renders. */
  onClose: () => void;
  onSafety: () => void;
  onRetest: () => void;
}) {
  const text = useMessages(readingsMessages);
  const [treatment, setTreatment] = useState<Treatment | undefined>(loadTreatment);
  const ref = useRef<HTMLElement>(null);
  useHeader({ title: text.plan, onBack: goBack, onClose, forPool: true });
  // Home may have been scrolled. Moving the focus has a screen reader announce the plan.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    ref.current?.focus({ preventScroll: true });
  }, []);
  // Ended while another screen was over this one, by a retest or in another tab: nothing to show.
  useLayoutEffect(() => {
    if (!treatment) onClose();
  }, [treatment]);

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
