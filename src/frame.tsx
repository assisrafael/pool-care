import type { ComponentChildren } from 'preact';
import { frameMessages } from './frame.messages.ts';
import { languages, useLanguage, useMessages, type Language } from './i18n.tsx';

// Each language is named in itself, so it can be found from either one.
const languageNames: Record<Language, string> = { 'pt-BR': 'Português', en: 'English' };

/** The lower edge of the header: the accent wave behind, the white one in front. */
function Wave() {
  return (
    <svg
      class="wave"
      viewBox="0 0 360 32"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path class="wave-back" d="M0 12C60 0 120 0 180 12S300 24 360 12V32H0Z" />
      <path class="wave-front" d="M0 21C60 9 120 9 180 21S300 33 360 21V32H0Z" />
    </svg>
  );
}

/** The page around every screen: app name, language switch and the place for the screen. */
export function Frame({ children }: { children: ComponentChildren }) {
  const { language, setLanguage } = useLanguage();
  const text = useMessages(frameMessages);

  return (
    <div class="frame">
      <header>
        <div class="header-content">
          <h1>Pool Care</h1>
          <div class="language-switch" role="group" aria-label={text.languageSwitch}>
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
        </div>
        <Wave />
      </header>
      <main>{children}</main>
    </div>
  );
}
