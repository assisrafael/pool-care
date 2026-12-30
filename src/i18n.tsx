import { createContext, type ComponentChildren } from 'preact';
import { useContext, useLayoutEffect, useState } from 'preact/hooks';
import { load, save } from './storage.ts';

export const languages = ['pt-BR', 'en'] as const;
export type Language = (typeof languages)[number];

/**
 * Declares the texts of one screen, in a `*.messages.ts` file next to it. The type check fails
 * when a key is in one language and not in the other.
 */
export function defineMessages<T extends object>(messages: {
  'pt-BR': T;
  en: NoInfer<T>;
}): Record<Language, T> {
  return messages;
}

export function isLanguage(value: unknown): value is Language {
  return languages.some((language) => language === value);
}

const LanguageContext = createContext<{
  language: Language;
  setLanguage: (language: Language) => void;
}>({ language: 'pt-BR', setLanguage: () => {} });

export function LanguageProvider({ children }: { children: ComponentChildren }) {
  // Portuguese until the owner chooses otherwise, whatever the phone's language is.
  const [language, setState] = useState<Language>(() => load('language', 1, isLanguage) ?? 'pt-BR');

  useLayoutEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  function setLanguage(next: Language) {
    setState(next);
    save('language', 1, next);
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function useMessages<T>(messages: Record<Language, T>): T {
  return messages[useLanguage().language];
}
