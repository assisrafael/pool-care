import { defineMessages } from './i18n.tsx';

interface Messages {
  languageSwitch: string;
  progress: string;
  step: (current: number, total: number) => string;
}

export const frameMessages = defineMessages<Messages>({
  'pt-BR': {
    languageSwitch: 'Idioma',
    progress: 'Andamento',
    step: (current, total) => `Etapa ${current} de ${total}`,
  },
  en: {
    languageSwitch: 'Language',
    progress: 'Progress',
    step: (current, total) => `Step ${current} of ${total}`,
  },
});
