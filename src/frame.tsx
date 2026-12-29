import type { ComponentChildren } from 'preact';
import { frameMessages } from './frame.messages.ts';
import { languages, useLanguage, useMessages, type Language } from './i18n.tsx';

// Each language is named in itself, so it can be found from either one.
const languageNames: Record<Language, string> = { 'pt-BR': 'Português', en: 'English' };

/** The page around every screen: app name, language switch and the place for the screen. */
export function Frame({ children }: { children: ComponentChildren }) {
  const { language, setLanguage } = useLanguage();
  const text = useMessages(frameMessages);

  return (
    <div class="frame">
      <header>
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
      </header>
      <main>{children}</main>
    </div>
  );
}
