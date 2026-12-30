import { poolVolume, type Pool } from './dosing/volume.ts';
import { useHeader } from './frame.tsx';
import { homeMessages } from './home.messages.ts';
import { useMessages } from './i18n.tsx';
import { dismissInstall, install, useInstall } from './install.ts';
import { useVolumeAmounts } from './pool-volume.tsx';
import { poolMessages } from './pool.messages.ts';
import { TreatmentLink } from './treatment.tsx';
import { useNewVersion } from './update.ts';

interface Props {
  pool: Pool;
  onEditPool: () => void;
  onSettings: () => void;
  onTreatment: () => void;
  onRetest: () => void;
  onRoutine: () => void;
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

export function Home({ pool, onEditPool, onSettings, onTreatment, onRetest, onRoutine }: Props) {
  useHeader({ onSettings });
  const text = useMessages(homeMessages);
  const poolText = useMessages(poolMessages);
  // A saved pool always has a volume.
  const { cubicMetres, litres } = useVolumeAmounts(poolVolume(pool)!);
  return (
    <>
      <NewVersionNotice />
      <InstallBanner />
      <section class="pool-summary">
        <h2>{text.title}</h2>
        <p class="pool-volume">{cubicMetres}</p>
        <p class="pool-details">
          {litres}
          {/* A pool saved in litres has no shape to name. */}
          {pool.shape !== 'litres' && ` · ${poolText.shapes[pool.shape]}`}
        </p>
        <div class="pool-actions">
          <button type="button" onClick={onEditPool}>
            {text.edit}
          </button>
          <button type="button" onClick={onRoutine}>
            {text.routine}
          </button>
        </div>
      </section>
      <TreatmentLink onOpen={onTreatment} onRetest={onRetest} />
    </>
  );
}
