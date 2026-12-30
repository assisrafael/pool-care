// How to recover a green pool: fixed text, so it needs no pool, reading or connection.
import { useLayoutEffect } from 'preact/hooks';
import { goBack } from './back.ts';
import { useHeader } from './frame.tsx';
import { guideMessages } from './guide.messages.ts';
import { useMessages } from './i18n.tsx';
import { readingsMessages } from './readings.messages.ts';

/** The way from the home screen to the guide. */
export function GuideLink({ onOpen }: { onOpen: () => void }) {
  const text = useMessages(guideMessages);
  return (
    <button type="button" class="guide-link" onClick={onOpen}>
      {text.open}
    </button>
  );
}

/** The step of `text.steps` that doses the shock. */
const SHOCK_STEP = 3;

interface Props {
  onCalculate: () => void;
  onSafety: () => void;
}

export function GuideScreen({ onCalculate, onSafety }: Props) {
  const text = useMessages(guideMessages);
  // The same safety warnings as the plan shows.
  const { warnings, warningsTitle } = useMessages(readingsMessages);
  useHeader({ title: text.title, onBack: goBack });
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
          </li>
        ))}
      </ol>
      <h2>{text.alwaysTitle}</h2>
      <ul>
        {text.always.map((warning) => (
          <li key={warning}>{warning}</li>
        ))}
      </ul>
      <h2>{text.safetyTitle}</h2>
      <ul>
        {Object.entries(warnings).map(([id, warning]) => (
          <li key={id}>{warning}</li>
        ))}
      </ul>
    </div>
  );
}
