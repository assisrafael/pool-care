import type { Measure } from './history.storage.ts';
import { defineMessages } from './i18n.tsx';

interface Messages {
  title: string;
  empty: string;
  measures: Record<Measure, string>;
  ppm: (value: string) => string;
  notMeasured: string;
  added: string;
  nothingAdded: string;
  amountNotRecorded: string;
  delete: string;
  deleted: (when: string) => string;
  undo: string;
}

export const historyMessages = defineMessages<Messages>({
  'pt-BR': {
    title: 'Histórico',
    empty: 'Nenhum teste no histórico.',
    measures: {
      freeChlorine: 'Cloro livre',
      ph: 'pH',
      alkalinity: 'Alcalinidade total',
      cya: 'Ácido cianúrico',
      hardness: 'Dureza cálcica',
    },
    ppm: (value) => `${value} ppm`,
    notMeasured: 'não medido',
    added: 'Colocado na água',
    nothingAdded: 'Nada marcado como colocado.',
    amountNotRecorded: 'quantidade não informada',
    delete: 'Excluir',
    deleted: (when) => `Teste de ${when} excluído.`,
    undo: 'Desfazer',
  },
  en: {
    title: 'History',
    empty: 'No tests in the history.',
    measures: {
      freeChlorine: 'Free chlorine',
      ph: 'pH',
      alkalinity: 'Total alkalinity',
      cya: 'Cyanuric acid',
      hardness: 'Calcium hardness',
    },
    ppm: (value) => `${value} ppm`,
    notMeasured: 'not measured',
    added: 'Added to the water',
    nothingAdded: 'Nothing marked as added.',
    amountNotRecorded: 'amount not recorded',
    delete: 'Delete',
    deleted: (when) => `Test of ${when} deleted.`,
    undo: 'Undo',
  },
});
