import { BackupCard } from './backup.tsx';
import { useHeader } from './frame.tsx';
import { languages, useLanguage, useMessages, type Language } from './i18n.tsx';
import { readingsMessages } from './readings.messages.ts';
import { ActionRow } from './row-link.tsx';
import { settingsMessages } from './settings.messages.ts';
import { themes, useTheme } from './theme.tsx';

// Set by vite.config.ts; null when the app was built without the repository history.
declare const __APP_VERSION__: { date: string; commit: string } | null;

// Each language is named in itself, so it can be found from either one.
const languageNames: Record<Language, string> = { 'pt-BR': 'Português', en: 'English' };

interface Props {
  onBack: () => void;
  onSafety: () => void;
}

/** Everything that is set once. */
export function SettingsScreen({ onBack, onSafety }: Props) {
  const { language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();
  const text = useMessages(settingsMessages);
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

      <BackupCard />

      <ActionRow icon="safety" class="warnings-row" onClick={onSafety}>
        <strong>{warningsTitle}</strong>
      </ActionRow>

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
