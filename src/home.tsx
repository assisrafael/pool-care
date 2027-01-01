import { useEffect, useLayoutEffect, useState } from 'preact/hooks';
import { dateText } from './clock.ts';
import { poolVolume, type Pool } from './dosing/volume.ts';
import { useDueText } from './due-text.tsx';
import { DEFAULT_TEST_DAYS, dueState, recordVisit } from './due.ts';
import { useHeader } from './frame.tsx';
import { GuideLink } from './guide.tsx';
import { historyMessages } from './history.messages.ts';
import { latestTest } from './history.storage.ts';
import { homeMessages } from './home.messages.ts';
import { useLanguage, useMessages } from './i18n.tsx';
import { dismissInstall, install, useInstall } from './install.ts';
import { useVolumeAmounts } from './pool-volume.tsx';
import { poolMessages } from './pool.messages.ts';
import { loadPoolList } from './pool.storage.ts';
import { loadOwnChoices } from './products.storage.ts';
import { ReadingsLink } from './readings.tsx';
import { RowLink } from './row-link.tsx';
import { loadTreatment } from './treatment.storage.ts';
import { TreatmentCard } from './treatment.tsx';
import { useNewVersion } from './update.ts';

interface Props {
  pool: Pool;
  /** Set with several pools: goes back to Home, which lists them. */
  onBack?: (() => void) | undefined;
  /** Set with one pool, whose page is the first screen. */
  onSettings?: (() => void) | undefined;
  onAddPool?: (() => void) | undefined;
  onEditPool: () => void;
  onTreatment: () => void;
  onTest: () => void;
  onRoutine: () => void;
  onGuide: () => void;
  onHistory: () => void;
  onProducts: () => void;
}

/** Stays in the page while empty, so that a screen reader says the notice when it appears. */
function NewVersionNotice() {
  const text = useMessages(homeMessages);
  const newVersion = useNewVersion();
  return (
    <div role="status">
      {newVersion && (
        <div class="new-version">
          <p>{text.newVersion}</p>
          <button
            type="button"
            class="icon-button"
            aria-label={text.reload}
            title={text.reload}
            onClick={() => window.location.reload()}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M19.4 15a8 8 0 1 1-1.7-8.7L20 9M20 4v5h-5" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}

/** The new version notice comes first: while it shows, this does not. */
function InstallBanner() {
  const text = useMessages(homeMessages);
  const way = useInstall();
  const newVersion = useNewVersion();
  if (!way || newVersion) return null;
  return (
    <section class="install-banner" aria-labelledby="install-title">
      <div>
        <h2 id="install-title">{text.installTitle}</h2>
        {way === 'button' ? (
          <button type="button" onClick={install}>
            {text.install}
          </button>
        ) : (
          <p>{text.installShare}</p>
        )}
      </div>
      <button
        type="button"
        class="icon-button"
        aria-label={text.dismissInstall}
        title={text.dismissInstall}
        onClick={dismissInstall}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </section>
  );
}

/** What the app tells about itself, at the top of the first screen. */
export function AppNotices() {
  return (
    <>
      <NewVersionNotice />
      <InstallBanner />
    </>
  );
}

/** The date and outcome of the latest test in the history, in one line. */
function useLastTestLine(): string {
  const { language } = useLanguage();
  const text = useMessages(homeMessages);
  const poolText = useMessages(poolMessages);
  const historyText = useMessages(historyMessages);
  const last = latestTest();
  if (!last) return historyText.empty;
  // A test with no recorded outcome still tells that it was corrected when something was added.
  const needsCorrection = last.needsCorrection ?? (last.added.length > 0 || undefined);
  const date = poolText.lastTested(dateText(last.at, language));
  if (needsCorrection === undefined) return date;
  return `${date} · ${needsCorrection ? text.neededCorrection : text.nothingToAdd}`;
}

/** The pool's size and shape, and how often it is to be tested. */
function PoolCard({ pool }: { pool: Pool }) {
  const text = useMessages(poolMessages);
  // A saved pool always has a volume.
  const { cubicMetres, litres } = useVolumeAmounts(poolVolume(pool)!);
  return (
    <div class="card pool-card">
      <p>
        <strong>{cubicMetres}</strong>
        <small>
          {pool.shape !== 'litres' && `${text.shapes[pool.shape]} · `}
          {litres}
        </small>
      </p>
      <p>
        <small>{text.testEvery(pool.testDays ?? DEFAULT_TEST_DAYS)}</small>
      </p>
    </div>
  );
}

/**
 * A pool: its size, what needs doing and the ways to what is kept for it, with the water test at the
 * bottom. The functions the header takes must keep their identity between renders.
 */
export function PoolPage({
  pool,
  onBack,
  onSettings,
  onAddPool,
  onEditPool,
  onTreatment,
  onTest,
  onRoutine,
  onGuide,
  onHistory,
  onProducts,
}: Props) {
  const poolText = useMessages(poolMessages);
  const text = useMessages(homeMessages);
  const { current, pools } = loadPoolList();
  const name = pools.find(({ id }) => id === current)?.name ?? poolText.defaultName;
  useHeader({
    title: name,
    cutTitle: true,
    onBack,
    onSettings,
    onEdit: onEditPool,
    editLabel: poolText.editNamed(name),
  });
  const [, setRenders] = useState(0);
  const [refused, setRefused] = useState(false);
  const redraw = () => setRenders((renders) => renders + 1);
  // The screen left may have been scrolled.
  useLayoutEffect(() => window.scrollTo(0, 0), []);
  // The day may have changed while the app was in the background.
  useEffect(() => {
    document.addEventListener('visibilitychange', redraw);
    return () => document.removeEventListener('visibilitychange', redraw);
  }, []);
  const treatment = loadTreatment();
  const state = dueState();
  const dueText = useDueText(state);
  const lastTest = useLastTestLine();
  const ownList = loadOwnChoices() !== undefined;
  return (
    <>
      {/* With one pool this page is the first screen; with several, Home is. */}
      {!onBack && <AppNotices />}
      <PoolCard pool={pool} />
      {/* A treatment in progress is the pool's state, and its card says it. */}
      {treatment ? (
        <TreatmentCard treatment={treatment} onOpen={onTreatment} />
      ) : (
        <div class="pool-state">
          <p class={state.due ? 'due' : undefined} role="status">
            {dueText}
          </p>
        </div>
      )}
      <RowLink icon="routine" title={text.routine} line={text.routineWhen} onOpen={onRoutine} />
      <GuideLink onOpen={onGuide} />
      <RowLink icon="history" title={poolText.history} line={lastTest} onOpen={onHistory} />
      {(pools.length > 1 || ownList) && (
        <RowLink
          icon="products"
          title={poolText.products}
          line={ownList ? poolText.ownProducts : poolText.sharedProducts}
          onOpen={onProducts}
        />
      )}
      <div class="page-end">
        <ReadingsLink primary={!treatment} onOpen={onTest} />
        {!treatment && !state.today && (
          <button
            type="button"
            onClick={() => {
              setRefused(!recordVisit());
              redraw();
            }}
          >
            {poolText.visited}
          </button>
        )}
        {refused && (
          <p class="error" role="alert">
            {poolText.visitNotStored}
          </p>
        )}
        {onAddPool && (
          <button type="button" onClick={onAddPool}>
            {poolText.add}
          </button>
        )}
      </div>
    </>
  );
}
