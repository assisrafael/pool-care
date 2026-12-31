import { defineMessages } from './i18n.tsx';

interface Messages {
  back: string;
  close: string;
  settings: string;
  progress: string;
  step: (current: number, total: number) => string;
  sections: string;
  tabs: { home: string; history: string; products: string };
}

export const frameMessages = defineMessages<Messages>({
  'pt-BR': {
    back: 'Voltar',
    close: 'Fechar',
    settings: 'Configurações',
    progress: 'Andamento',
    step: (current, total) => `Etapa ${current} de ${total}`,
    sections: 'Seções',
    tabs: { home: 'Início', history: 'Histórico', products: 'Produtos' },
  },
  en: {
    back: 'Back',
    close: 'Close',
    settings: 'Settings',
    progress: 'Progress',
    step: (current, total) => `Step ${current} of ${total}`,
    sections: 'Sections',
    tabs: { home: 'Home', history: 'History', products: 'Products' },
  },
});
