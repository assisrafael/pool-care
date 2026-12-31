import { useEffect, useState } from 'preact/hooks';
import { dateText } from './clock.ts';
import { poolVolume, type Pool } from './dosing/volume.ts';
import { useDueText } from './due-text.tsx';
import { dueState, recordVisit } from './due.ts';
import { useHeader } from './frame.tsx';
import { GuideLink } from './guide.tsx';
import { latestTest } from './history.storage.ts';
import { homeMessages } from './home.messages.ts';
import { useLanguage, useMessages } from './i18n.tsx';
import { dismissInstall, install, useInstall } from './install.ts';
import { SWITCHER_OPENER } from './pool-switcher.tsx';
import { useVolumeAmounts } from './pool-volume.tsx';
import { poolMessages } from './pool.messages.ts';
import { loadPoolList } from './pool.storage.ts';
import { ReadingsLink } from './readings.tsx';
import { RowLink } from './row-link.tsx';
import { loadTreatment } from './treatment.storage.ts';
import { TreatmentCard } from './treatment.tsx';
import { useNewVersion } from './update.ts';

interface Props {
  pool: Pool;
  onPools: () => void;
  onEditPool: () => void;
  onSettings: () => void;
  onTreatment: () => void;
  onTest: () => void;
  onRoutine: () => void;
  onGuide: () => void;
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

/** The date and outcome of the latest test in the history, if there is one. Not a button. */
function LastTest() {
  const { language } = useLanguage();
  const text = useMessages(homeMessages);
  const last = latestTest();
  if (!last) return null;
  // A test with no recorded outcome still tells that it was corrected when something was added.
  const needsCorrection = last.needsCorrection ?? (last.added.length > 0 || undefined);
  const date = dateText(last.at, language);
  return (
    <section class="card last-test" aria-labelledby="last-test-title">
      <h2 id="last-test-title">{text.lastTest}</h2>
      <p>{date}</p>
      {needsCorrection !== undefined && (
        <p class="outcome">{needsCorrection ? text.neededCorrection : text.nothingToAdd}</p>
      )}
    </section>
  );
}

/** The chosen pool's size, with the pencil that edits it. The header already says its name. */
function PoolCard({ pool, name, onEdit }: { pool: Pool; name: string; onEdit: () => void }) {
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
      <button
        type="button"
        class="icon-button"
        aria-label={text.editNamed(name)}
        title={text.editNamed(name)}
        onClick={onEdit}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />
        </svg>
      </button>
    </div>
  );
}

/** When the chosen pool is to be tested, and the way to count a visit with no test. */
function PoolState() {
  const text = useMessages(poolMessages);
  const [, setRenders] = useState(0);
  const [refused, setRefused] = useState(false);
  const redraw = () => setRenders((renders) => renders + 1);
  const state = dueState();
  const dueText = useDueText(state);
  // The day may have changed while the app was in the background.
  useEffect(() => {
    document.addEventListener('visibilitychange', redraw);
    return () => document.removeEventListener('visibilitychange', redraw);
  }, []);
  return (
    <div class="pool-state">
      <p class={state.due ? 'due' : undefined} role="status">
        {dueText}
      </p>
      {!state.today && (
        <button
          type="button"
          onClick={() => {
            setRefused(!recordVisit());
            redraw();
          }}
        >
          {text.visited}
        </button>
      )}
      {refused && (
        <p class="error" role="alert">
          {text.visitNotStored}
        </p>
      )}
    </div>
  );
}

/** The pool first, then what is most urgent: the treatment in progress, then testing the water. */
export function Home({
  pool,
  onPools,
  onEditPool,
  onSettings,
  onTreatment,
  onTest,
  onRoutine,
  onGuide,
}: Props) {
  const poolText = useMessages(poolMessages);
  const { current, pools } = loadPoolList();
  const name = pools.find(({ id }) => id === current)?.name ?? poolText.defaultName;
  useHeader({
    onSettings,
    switcher: { id: SWITCHER_OPENER, text: name, label: poolText.switchFrom(name) },
    onSwitch: onPools,
  });
  const text = useMessages(homeMessages);
  const treatment = loadTreatment();
  return (
    <>
      <NewVersionNotice />
      <InstallBanner />
      <PoolCard pool={pool} name={name} onEdit={onEditPool} />
      {/* A treatment in progress is the pool's state, and its card says it. */}
      {!treatment && <PoolState />}
      {treatment ? <TreatmentCard treatment={treatment} onOpen={onTreatment} /> : <LastTest />}
      <ReadingsLink primary={!treatment} onOpen={onTest} />
      <RowLink title={text.routine} line={text.routineWhen} onOpen={onRoutine} />
      <GuideLink onOpen={onGuide} />
    </>
  );
}
