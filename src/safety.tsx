// The general safety warnings on one screen: fixed text, so it needs no pool, reading or connection.
import { useLayoutEffect, useRef } from 'preact/hooks';
import { goBack } from './back.ts';
import { useHeader } from './frame.tsx';
import { useMessages } from './i18n.tsx';
import { readingsMessages } from './readings.messages.ts';

/** All the warnings, for a screen that sets the header itself. */
export function SafetyWarnings() {
  const { warnings, warningsTitle } = useMessages(readingsMessages);
  const ref = useRef<HTMLElement>(null);
  // The screen this one was opened from may have been scrolled. Moving the focus to the new
  // screen has a screen reader announce it.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    ref.current!.focus({ preventScroll: true });
  }, []);

  return (
    <section class="safety" ref={ref} tabIndex={-1} aria-label={warningsTitle}>
      <ul>
        {Object.entries(warnings).map(([id, warning]) => (
          <li key={id}>{warning}</li>
        ))}
      </ul>
    </section>
  );
}

export function SafetyScreen() {
  const { warningsTitle } = useMessages(readingsMessages);
  useHeader({ title: warningsTitle, onBack: goBack });
  return <SafetyWarnings />;
}
