// Home with several pools: all of them, those that need attention first.
import { useEffect, useLayoutEffect, useState } from 'preact/hooks';
import { clockText } from './clock.ts';
import { useDueText } from './due-text.tsx';
import { dueState, type Due } from './due.ts';
import { useHeader } from './frame.tsx';
import { AppNotices } from './home.tsx';
import { useLanguage, useMessages } from './i18n.tsx';
import { nameOrder } from './pool-order.ts';
import { poolMessages } from './pool.messages.ts';
import { loadPoolList } from './pool.storage.ts';
import { readingsMessages } from './readings.messages.ts';
import { ActionRow } from './row-link.tsx';
import { loadTreatment, waitingUntil, type Treatment } from './treatment.storage.ts';

/** More pools than this get a search field. */
const SEARCH_ABOVE = 6;

/** A name as it is searched for: without capitals or accents. */
const plain = (name: string) => name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

interface Entry {
  id: string;
  name: string;
  treatment: Treatment | undefined;
  state: Due;
}

/** The time to test again while waiting, or else the next step of the treatment. */
function TreatmentLine({ treatment }: { treatment: Treatment }) {
  const { language } = useLanguage();
  const text = useMessages(readingsMessages);
  const retest = waitingUntil(treatment);
  if (retest !== undefined) return <>{text.retestAt(clockText(retest, language))}</>;
  const step = treatment.plan.steps[treatment.done.length];
  return <>{step ? text.steps[step.kind] : text.allDone}</>;
}

function DueLine({ state }: { state: Due }) {
  return <>{useDueText(state)}</>;
}

function PoolItem({ entry, onOpen }: { entry: Entry; onOpen: (id: string) => void }) {
  const { id, name, treatment, state } = entry;
  return (
    <li>
      <ActionRow icon="pool" class="pool-row" onClick={() => onOpen(id)}>
        <strong>{name}</strong>
        <span class={!treatment && state.due ? 'due' : undefined}>
          {treatment ? <TreatmentLine treatment={treatment} /> : <DueLine state={state} />}
        </span>
      </ActionRow>
    </li>
  );
}

interface Props {
  onOpen: (id: string) => void;
  onSettings: () => void;
  onAddPool: () => void;
}

/** The functions the header takes must keep their identity between renders. */
export function Overview({ onOpen, onSettings, onAddPool }: Props) {
  useHeader({ onSettings, onAddPool });
  const text = useMessages(poolMessages);
  const readings = useMessages(readingsMessages);
  const { language } = useLanguage();
  const [query, setQuery] = useState('');
  const [, setRenders] = useState(0);
  // The screen left may have been scrolled.
  useLayoutEffect(() => window.scrollTo(0, 0), []);
  // The day or the hour may have changed while the app was in the background.
  useEffect(() => {
    const redraw = () => setRenders((renders) => renders + 1);
    document.addEventListener('visibilitychange', redraw);
    return () => document.removeEventListener('visibilitychange', redraw);
  }, []);

  // The most overdue first, then those with longest to go last; then by name.
  const compare = nameOrder(language);
  const pools: Entry[] = loadPoolList().pools.map(({ id, name = text.defaultName }) => ({
    id,
    name,
    treatment: loadTreatment(id),
    state: dueState(id),
  }));
  const searchable = pools.length > SEARCH_ABOVE;
  const wanted = plain(query.trim());
  const found = pools.filter(({ name }) => plain(name).includes(wanted));
  // Both never tested give NaN, which also falls to the name.
  const byDue = (a: Entry, b: Entry) => b.state.late - a.state.late || compare(a.name, b.name);
  const idle = found.filter(({ treatment }) => !treatment).sort(byDue);
  const groups = [
    {
      key: 'treatment',
      title: readings.inProgress,
      entries: found.filter(({ treatment }) => treatment).sort((a, b) => compare(a.name, b.name)),
    },
    { key: 'due', title: text.toTest, entries: idle.filter(({ state }) => state.due) },
    { key: 'current', title: text.current, entries: idle.filter(({ state }) => !state.due) },
  ];

  return (
    <>
      {/* Outside the list, whose headings are styled as those of the groups. */}
      <AppNotices />
      <div class="overview">
        {searchable && (
          <div class="field">
            <label for="pool-search">{text.search}</label>
            <input
              id="pool-search"
              type="search"
              autocomplete="off"
              enterkeyhint="search"
              value={query}
              onInput={(event) => setQuery(event.currentTarget.value)}
            />
          </div>
        )}
        {/* Stays in the page while empty, so that a screen reader says it when it appears. */}
        <div role="status">{found.length === 0 && <p>{text.noMatch}</p>}</div>
        {groups.map(
          ({ key, title, entries }) =>
            entries.length > 0 && (
              <section key={key} aria-labelledby={`group-${key}`}>
                <h2 id={`group-${key}`}>{title}</h2>
                <ul>
                  {entries.map((entry) => (
                    <PoolItem key={entry.id} entry={entry} onOpen={onOpen} />
                  ))}
                </ul>
              </section>
            ),
        )}
      </div>
    </>
  );
}
