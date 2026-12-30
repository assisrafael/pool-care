// The history (`history.storage.ts`), newest first.
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { useHeader } from './frame.tsx';
import { historyMessages } from './history.messages.ts';
import {
  deleteTest,
  loadHistory,
  measures,
  restoreTest,
  type Measure,
  type Test,
} from './history.storage.ts';
import { useLanguage, useMessages, type Language } from './i18n.tsx';
import { amountText, ProductName } from './readings-plan.tsx';

function dateText(at: number, language: Language): string {
  return new Date(at).toLocaleString(language, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
}

function TestItem({
  test,
  restored,
  onDelete,
}: {
  test: Test;
  /** Whether it has just been put back, and takes the focus. */
  restored: boolean;
  onDelete: () => void;
}) {
  const { language } = useLanguage();
  const text = useMessages(historyMessages);
  const deleteRef = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (restored) deleteRef.current?.focus();
  }, [restored]);
  const title = `test-${test.id}`;

  function reading(measure: Measure) {
    const value = test.readings[measure];
    if (value === undefined) return text.notMeasured;
    const number = value.toLocaleString(language, {
      minimumFractionDigits: measure === 'ph' ? 1 : 0,
      maximumFractionDigits: 2,
    });
    return measure === 'ph' ? number : text.ppm(number);
  }

  return (
    <li class="card">
      <h2 id={title}>{dateText(test.at, language)}</h2>
      <dl>
        {measures.map((measure) => (
          <div key={measure}>
            <dt>{text.measures[measure]}</dt>
            <dd>{reading(measure)}</dd>
          </div>
        ))}
      </dl>
      {test.added.length > 0 ? (
        <>
          <h3>{text.added}</h3>
          <ul>
            {test.added.map(({ id, product, amount }) => (
              <li key={id}>
                <ProductName id={product} />
                {': '}
                <strong>{amount ? amountText(amount, language) : text.amountNotRecorded}</strong>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p>{text.nothingAdded}</p>
      )}
      <button type="button" ref={deleteRef} aria-describedby={title} onClick={onDelete}>
        {text.delete}
      </button>
    </li>
  );
}

export function HistoryScreen({ onBack }: { onBack: () => void }) {
  const { language } = useLanguage();
  const text = useMessages(historyMessages);
  const [tests, setTests] = useState(loadHistory);
  // The last entry deleted, so that it can be put back.
  const [removed, setRemoved] = useState<Test>();
  const [restored, setRestored] = useState<string>();
  const undoRef = useRef<HTMLButtonElement>(null);
  useHeader({ title: text.title, onBack });
  // Settings may have been scrolled.
  useLayoutEffect(() => window.scrollTo(0, 0), []);
  // The button pressed is gone: keep the keyboard next to where it was.
  useLayoutEffect(() => undoRef.current?.focus(), [removed]);

  const newest = tests.toReversed().sort((a, b) => b.at - a.at);
  // Where the deleted entry was, to offer "Undo" there.
  const gap = removed ? newest.filter((test) => test.at > removed.at).length : -1;

  const items = newest.map((test) => (
    <TestItem
      key={test.id}
      test={test}
      restored={restored === test.id}
      onDelete={() => {
        deleteTest(test.id);
        setTests(loadHistory());
        setRemoved(test);
        setRestored(undefined);
      }}
    />
  ));
  if (removed) {
    items.splice(
      gap,
      0,
      <li key="undo" class="undo">
        <p id="deleted">{text.deleted(dateText(removed.at, language))}</p>
        <button
          type="button"
          ref={undoRef}
          aria-describedby="deleted"
          onClick={() => {
            restoreTest(removed);
            setTests(loadHistory());
            setRemoved(undefined);
            setRestored(removed.id);
          }}
        >
          {text.undo}
        </button>
      </li>,
    );
  }

  return (
    <div class="history">
      {newest.length === 0 && <p>{text.empty}</p>}
      {items.length > 0 && <ul>{items}</ul>}
    </div>
  );
}
