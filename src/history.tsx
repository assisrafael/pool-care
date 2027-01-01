// The history (`history.storage.ts`), newest first: of every pool, or of one.
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { useHeader } from './frame.tsx';
import { historyMessages } from './history.messages.ts';
import {
  deleteTest,
  loadHistory,
  measures,
  restoreTest,
  type Amount,
  type Measure,
  type Test,
} from './history.storage.ts';
import { useLanguage, useMessages, type Language } from './i18n.tsx';
import { nameOrder } from './pool-order.ts';
import { poolMessages } from './pool.messages.ts';
import { loadPoolList } from './pool.storage.ts';
import { amountText, ProductName } from './readings-plan.tsx';
import { readingsMessages } from './readings.messages.ts';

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
  pool,
  name,
  restored,
  onDelete,
}: {
  test: Test;
  pool: string;
  /** The pool's name, when the list mixes pools. */
  name: string | undefined;
  /** Whether it has just been put back, and takes the focus. */
  restored: boolean;
  onDelete: () => void;
}) {
  const { language } = useLanguage();
  const text = useMessages(historyMessages);
  const { routine } = useMessages(readingsMessages);
  const deleteRef = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (restored) deleteRef.current?.focus();
  }, [restored]);
  const title = `test-${pool}-${test.id}`;

  function reading(measure: Measure) {
    const value = test.readings[measure];
    if (value === undefined) return text.notMeasured;
    const number = value.toLocaleString(language, {
      minimumFractionDigits: measure === 'ph' ? 1 : 0,
      maximumFractionDigits: 2,
    });
    return measure === 'ph' ? number : text.ppm(number);
  }

  function amountLine(amount: Amount | undefined) {
    if (!amount) return text.amountNotRecorded;
    return amount.unit === 'tablet'
      ? routine.tabletCount(amount.amount)
      : amountText(amount, language);
  }

  return (
    <li class="card">
      <h2 id={title}>{dateText(test.at, language)}</h2>
      {name !== undefined && (
        <p class="history-pool" id={`${title}-pool`}>
          {name}
        </p>
      )}
      {test.doseOnly ? (
        <p>{text.routineDose}</p>
      ) : (
        <dl>
          {measures.map((measure) => (
            <div key={measure}>
              <dt>{text.measures[measure]}</dt>
              <dd>{reading(measure)}</dd>
            </div>
          ))}
        </dl>
      )}
      {test.added.length > 0 ? (
        <>
          <h3>{text.added}</h3>
          <ul>
            {test.added.map(({ id, product, amount }) => (
              <li key={id}>
                <ProductName id={product} />
                {': '}
                <strong>{amountLine(amount)}</strong>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p>{text.nothingAdded}</p>
      )}
      <button
        type="button"
        ref={deleteRef}
        aria-describedby={name === undefined ? title : `${title} ${title}-pool`}
        onClick={onDelete}
      >
        {text.delete}
      </button>
    </li>
  );
}

interface Entry {
  pool: string;
  test: Test;
}

const loadEntries = (): Entry[] =>
  loadPoolList().pools.flatMap(({ id }) => loadHistory(id).map((test) => ({ pool: id, test })));

/** With a `pool`, only its tests, on a page of its own that `onBack` leaves. */
export function HistoryScreen({ pool, onBack }: { pool?: string; onBack?: () => void }) {
  const { language } = useLanguage();
  const text = useMessages(historyMessages);
  const poolText = useMessages(poolMessages);
  const [entries, setEntries] = useState(loadEntries);
  // The pool chosen in the filter; empty for all of them.
  const [filter, setFilter] = useState('');
  // The last entry deleted, so that it can be put back.
  const [removed, setRemoved] = useState<Entry>();
  const [restored, setRestored] = useState<Test>();
  const undoRef = useRef<HTMLButtonElement>(null);
  useHeader({ title: text.title, onBack, forPool: pool !== undefined });
  // The screen left may have been scrolled.
  useLayoutEffect(() => window.scrollTo(0, 0), []);
  // The button pressed is gone: keep the keyboard next to where it was.
  useLayoutEffect(() => undoRef.current?.focus(), [removed]);

  const compare = nameOrder(language);
  const pools = loadPoolList()
    .pools.map(({ id, name = poolText.defaultName }) => ({ id, name }))
    .sort((a, b) => compare(a.name, b.name));
  const mixed = pool === undefined && pools.length > 1;
  const wanted = pool ?? filter;
  const newest = entries
    .filter((entry) => !wanted || entry.pool === wanted)
    .toReversed()
    .sort((a, b) => b.test.at - a.test.at);
  // Where the deleted entry was, to offer "Undo" there.
  const gap = removed ? newest.filter(({ test }) => test.at > removed.test.at).length : -1;

  const items = newest.map(({ pool: id, test }) => (
    <TestItem
      key={`${id}-${test.id}`}
      test={test}
      pool={id}
      name={mixed ? pools.find((entry) => entry.id === id)!.name : undefined}
      restored={restored === test}
      onDelete={() => {
        deleteTest(test.id, id);
        setEntries(loadEntries());
        setRemoved({ pool: id, test });
        setRestored(undefined);
      }}
    />
  ));
  if (removed) {
    items.splice(
      gap,
      0,
      <li key="undo" class="undo">
        <p id="deleted">
          {(removed.test.doseOnly ? text.deletedDose : text.deleted)(
            dateText(removed.test.at, language),
          )}
        </p>
        <button
          type="button"
          ref={undoRef}
          aria-describedby="deleted"
          onClick={() => {
            restoreTest(removed.test, removed.pool);
            const next = loadEntries();
            setEntries(next);
            setRemoved(undefined);
            setRestored(
              next.find((entry) => entry.pool === removed.pool && entry.test.id === removed.test.id)
                ?.test,
            );
          }}
        >
          {text.undo}
        </button>
      </li>,
    );
  }

  return (
    <div class="history">
      {mixed && (
        <div class="field">
          <label for="history-pool">{poolText.filter}</label>
          <select
            id="history-pool"
            value={filter}
            onChange={(event) => {
              setFilter(event.currentTarget.value);
              // What was deleted may not be of the pool now shown.
              setRemoved(undefined);
              setRestored(undefined);
            }}
          >
            <option value="">{poolText.allPools}</option>
            {pools.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </div>
      )}
      {newest.length === 0 && <p>{text.empty}</p>}
      {items.length > 0 && <ul>{items}</ul>}
    </div>
  );
}
