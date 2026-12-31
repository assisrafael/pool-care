// The drawer from the bottom of Home that lists the pools, to choose one or add another.
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { clockText, dateText } from './clock.ts';
import { poolVolume } from './dosing/volume.ts';
import { useDueText } from './due-text.tsx';
import { dueState, type Due } from './due.ts';
import { latestTest } from './history.storage.ts';
import { useLanguage, useMessages } from './i18n.tsx';
import { useVolumeAmounts } from './pool-volume.tsx';
import { poolMessages } from './pool.messages.ts';
import { listPools, loadPoolList, type SavedPool } from './pool.storage.ts';
import { readingsMessages } from './readings.messages.ts';
import { loadTreatment, waitingUntil, type Treatment } from './treatment.storage.ts';

/** The id of the button in the header that opens the drawer, which gets the focus back. */
export const SWITCHER_OPENER = 'pool-switcher-opener';

/** The volume and shape of a pool, in one line. A pool saved in litres has no shape to name. */
export function PoolSummary({ pool }: { pool: NonNullable<SavedPool['pool']> }) {
  const text = useMessages(poolMessages);
  // A saved pool always has a volume.
  const { cubicMetres } = useVolumeAmounts(poolVolume(pool)!);
  return (
    <>
      {cubicMetres}
      {pool.shape !== 'litres' && ` · ${text.shapes[pool.shape]}`}
    </>
  );
}

/** More pools than this get a search field. */
const SEARCH_ABOVE = 6;

/** A name as it is searched for: without capitals or accents. */
const plain = (name: string) => name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Compares pool names as the language orders them, with "Pool 2" before "Pool 10". */
export const nameOrder = (language: string) =>
  new Intl.Collator(language, { numeric: true }).compare;

/** What a pool's row says about its water: the treatment or when to test, and the last test. */
function PoolStatus({
  id,
  treatment,
  state,
}: {
  id: string;
  treatment: Treatment | undefined;
  state: Due;
}) {
  const { language } = useLanguage();
  const text = useMessages(poolMessages);
  const readings = useMessages(readingsMessages);
  const retest = treatment && waitingUntil(treatment);
  const last = latestTest(id);
  const dueText = useDueText(state);
  return (
    <>
      {treatment ? (
        <small class="drawer-treatment">{readings.inProgress}</small>
      ) : (
        <small class={state.due ? 'due' : undefined}>{dueText}</small>
      )}
      {retest !== undefined && <small>{readings.retestAt(clockText(retest, language))}</small>}
      {last && <small>{text.lastTested(dateText(last.at, language))}</small>}
    </>
  );
}

/**
 * How much of the bottom of the screen the on-screen keyboard covers, in pixels. Zero where the
 * browser makes the page itself shorter, and while zoomed in, which also shrinks what is seen.
 */
function useKeyboardHeight(): number {
  const [height, setHeight] = useState(0);
  useLayoutEffect(() => {
    const view = window.visualViewport;
    if (!view) return;
    const measure = () => {
      const covered = window.innerHeight - view.height - view.offsetTop;
      setHeight(view.scale > 1.01 ? 0 : Math.max(0, Math.round(covered)));
    };
    measure();
    view.addEventListener('resize', measure);
    view.addEventListener('scroll', measure);
    return () => {
      view.removeEventListener('resize', measure);
      view.removeEventListener('scroll', measure);
    };
  }, []);
  return height;
}

interface Props {
  onChoose: (id: string) => void;
  onAdd: () => void;
  onClose: () => void;
}

export function PoolSwitcher({ onChoose, onAdd, onClose }: Props) {
  const text = useMessages(poolMessages);
  const ref = useRef<HTMLDialogElement>(null);
  const chosen = useRef<HTMLButtonElement>(null);
  const { current } = loadPoolList();
  const { language } = useLanguage();
  const [query, setQuery] = useState('');
  const keyboard = useKeyboardHeight();

  // Those with a treatment first, then the most overdue, up to those with longest to go; then by name.
  const compare = nameOrder(language);
  const pools = listPools()
    .map(({ id, name = text.defaultName, pool }) => ({
      id,
      name,
      pool,
      treatment: loadTreatment(id),
      state: dueState(id),
    }))
    .sort(
      (a, b) =>
        Number(!a.treatment) - Number(!b.treatment) ||
        // Both never tested give NaN, which also falls to the name.
        (a.treatment ? 0 : b.state.late - a.state.late) ||
        compare(a.name, b.name),
    );
  const searchable = pools.length > SEARCH_ABOVE;
  const wanted = plain(query.trim());
  const found = pools.filter(({ name }) => plain(name).includes(wanted));

  useLayoutEffect(() => {
    ref.current!.showModal();
    chosen.current?.focus();
    // Removing an open dialog leaves the focus nowhere: hand it back once the page is usable.
    return () => queueMicrotask(() => document.getElementById(SWITCHER_OPENER)?.focus());
  }, []);

  return (
    <dialog
      class={searchable ? 'drawer searchable' : 'drawer'}
      style={{ '--keyboard': `${keyboard}px` }}
      ref={ref}
      aria-labelledby="drawer-title"
      // Escape and the phone's back close it through the history, as every other screen.
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // A browser may close it anyway, when asked twice.
      onClose={onClose}
      // The content fills the dialog, so a click on the dialog itself is on the backdrop.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div class="drawer-content">
        <div class="drawer-header">
          <h2 id="drawer-title">{text.pools}</h2>
          <button
            type="button"
            class="icon-button"
            aria-label={text.close}
            title={text.close}
            onClick={onClose}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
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
        <ul>
          {found.map(({ id, name, pool, treatment, state }) => (
            <li key={id}>
              <button
                type="button"
                class="drawer-pool"
                ref={id === current ? chosen : undefined}
                aria-current={id === current ? 'true' : undefined}
                onClick={() => onChoose(id)}
              >
                <span>
                  <strong>{name}</strong>
                  {pool && (
                    <small>
                      <PoolSummary pool={pool} />
                    </small>
                  )}
                  <PoolStatus id={id} treatment={treatment} state={state} />
                </span>
              </button>
            </li>
          ))}
        </ul>
        <button type="button" class="primary drawer-add" onClick={onAdd}>
          {text.add}
        </button>
      </div>
    </dialog>
  );
}
