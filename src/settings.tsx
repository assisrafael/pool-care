import { poolVolume, type Pool } from './dosing/volume.ts';
import { useHeader } from './frame.tsx';
import { languages, useLanguage, useMessages, type Language } from './i18n.tsx';
import { VolumeText } from './pool-volume.tsx';
import { poolMessages } from './pool.messages.ts';
import { settingsMessages } from './settings.messages.ts';

// Each language is named in itself, so it can be found from either one.
const languageNames: Record<Language, string> = { 'pt-BR': 'Português', en: 'English' };

interface Props {
  /** The saved pool, when there is one. */
  pool: Pool | undefined;
  onBack: () => void;
  onEditPool: () => void;
  onProducts: () => void;
}

/** Everything that is set once. */
export function SettingsScreen({ pool, onBack, onEditPool, onProducts }: Props) {
  const { language, setLanguage } = useLanguage();
  const text = useMessages(settingsMessages);
  const poolText = useMessages(poolMessages);
  useHeader({ title: text.title, onBack });

  return (
    <div class="settings">
      <section class="card">
        <h2 id="language-title">{text.language}</h2>
        <div class="language-switch" role="group" aria-labelledby="language-title">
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

      <section class="card">
        <h2>{text.about}</h2>
        <p>{text.aboutText}</p>
      </section>
    </div>
  );
}
