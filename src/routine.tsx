// The routine chlorine dose, looked up from home without testing the water.
import { useLayoutEffect, useRef } from 'preact/hooks';
import { goBack } from './back.ts';
import { poolVolume, type Pool } from './dosing/volume.ts';
import { useHeader } from './frame.tsx';
import { recordRoutineDose, type Amount } from './history.storage.ts';
import { homeMessages } from './home.messages.ts';
import { useMessages } from './i18n.tsx';
import { chosenProducts } from './products.storage.ts';
import { RoutineChlorine } from './readings-plan.tsx';
import { readingsMessages } from './readings.messages.ts';

export function RoutineScreen({
  pool,
  recorded,
  onRecorded,
  onSafety,
}: {
  pool: Pool;
  /** The dose recorded since the screen was opened, kept through a visit to the safety screen. */
  recorded: Amount | undefined;
  onRecorded: (amount: Amount) => void;
  onSafety: () => void;
}) {
  const chlorine = chosenProducts().chlorine;
  const text = useMessages(homeMessages);
  const { estimate, warningsTitle } = useMessages(readingsMessages);
  const ref = useRef<HTMLElement>(null);
  useHeader({ title: text.routine, onBack: goBack, forPool: true });
  // Home may have been scrolled. Moving the focus has a screen reader announce the screen.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    ref.current!.focus({ preventScroll: true });
  }, []);

  return (
    // Laid out as the plan is, where this dose is also shown.
    <section class="plan" ref={ref} tabIndex={-1} aria-label={text.routine}>
      <p>{text.routineInRange}</p>
      {/* A saved pool always has a volume. */}
      <RoutineChlorine
        chlorine={chlorine}
        volume={poolVolume(pool)!}
        recorded={recorded}
        onRecord={(amount) => {
          const saved = recordRoutineDose(chlorine, amount);
          if (saved) onRecorded(amount);
          return saved;
        }}
      />
      <p class="notice">{estimate}</p>
      <button type="button" class="safety-link" onClick={onSafety}>
        {warningsTitle}
      </button>
    </section>
  );
}
