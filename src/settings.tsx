import { BackupCard } from './backup.tsx';
import { poolVolume, type Pool } from './dosing/volume.ts';
import { useHeader } from './frame.tsx';
import { languages, useLanguage, useMessages, type Language } from './i18n.tsx';
import { VolumeText } from './pool-volume.tsx';
import { poolMessages } from './pool.messages.ts';
import { readingsMessages } from './readings.messages.ts';
import { settingsMessages } from './settings.messages.ts';
import { themes, useTheme } from './theme.tsx';

// Set by vite.config.ts; null when the app was built without the repository history.
declare const __APP_VERSION__: { date: string; commit: string } | null;

// Each language is named in itself, so it can be found from either one.
const languageNames: Record<Language, string> = { 'pt-BR': 'Português', en: 'English' };

interface Props {
  /** The saved pool, when there is one. */
  pool: Pool | undefined;
  onBack: () => void;
  onEditPool: () => void;
  onProducts: () => void;
  onHistory: () => void;
  onSafety: () => void;
}

/** Everything that is set once. */
export function SettingsScreen({
  pool,
  onBack,
  onEditPool,
  onProducts,
  onHistory,
  onSafety,
}: Props) {
  const { language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();
  const text = useMessages(settingsMessages);
  const poolText = useMessages(poolMessages);
  const { warningsTitle } = useMessages(readingsMessages);
  useHeader({ title: text.title, onBack });
  // The date has no time of day: reading and writing it as UTC keeps the same day everywhere.
  const version = __APP_VERSION__
    ? `${new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeZone: 'UTC' }).format(
        new Date(__APP_VERSION__.date),
      )} · ${__APP_VERSION__.commit}`
    : text.unknownVersion;

  return (
    <div class="settings">
      <section class="card">
        <h2 id="language-title">{text.language}</h2>
        <div class="pill-switch" role="group" aria-labelledby="language-title">
          {languages.map((option) => (
            <button
              key={option}
              type="button"
              lang={option}
              aria-pressed={option === language}
              onClick={() => setLanguage(option)}
            >
              {languageNames[option]}
            </button>
          ))}
        </div>
      </section>

      <section class="card">
        <h2 id="theme-title">{text.theme}</h2>
        <div class="pill-switch" role="group" aria-labelledby="theme-title">
          {themes.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={option === theme}
              onClick={() => setTheme(option)}
            >
              {text.themes[option]}
            </button>
          ))}
        </div>
      </section>

      <button type="button" class="card card-link" onClick={onEditPool}>
        <strong>{text.pool}</strong>
        {pool ? (
          <>
            {pool.shape !== 'litres' && <span>{poolText.shapes[pool.shape]}</span>}
            <span>
              {/* A saved pool always has a volume. */}
              {poolText.volume}: <VolumeText volume={poolVolume(pool)!} />
            </span>
          </>
        ) : (
          <span>{text.noPool}</span>
        )}
      </button>

      <button type="button" class="card card-link" onClick={onProducts}>
        <strong>{text.products}</strong>
      </button>

      <button type="button" class="card card-link" onClick={onHistory}>
        <strong>{text.history}</strong>
      </button>

      <button type="button" class="card card-link" onClick={onSafety}>
        <strong>{warningsTitle}</strong>
      </button>

      <BackupCard />

      <section class="card">
        <h2>{text.about}</h2>
        <p>{text.aboutText}</p>
        <p>{text.notAffiliated}</p>
        <p>
          {text.version}: {version}
        </p>
      </section>
    </div>
  );
}
