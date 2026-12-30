import type { DialReading, DialStatus } from './dial.tsx';
import { defineMessages } from './i18n.tsx';

interface Messages {
  names: Record<DialReading, string>;
  status: Record<DialStatus, string>;
  decrease: (name: string) => string;
  increase: (name: string) => string;
  ideal: (min: string, max: string) => string;
  errors: { empty: string; notANumber: string; phOutOfRange: string };
}

export const dialMessages = defineMessages<Messages>({
  'pt-BR': {
    names: {
      freeChlorine: 'Cloro livre (ppm)',
      ph: 'pH',
      alkalinity: 'Alcalinidade total (ppm)',
    },
    status: { low: 'baixo', inRange: 'na faixa', high: 'alto' },
    decrease: (name) => `Diminuir ${name}`,
    increase: (name) => `Aumentar ${name}`,
    ideal: (min, max) => `Ideal: ${min} a ${max}`,
    errors: {
      empty: 'Digite um valor.',
      notANumber: 'Digite um número, zero ou maior.',
      phOutOfRange: 'O pH vai de 0 a 14.',
    },
  },
  en: {
    names: {
      freeChlorine: 'Free chlorine (ppm)',
      ph: 'pH',
      alkalinity: 'Total alkalinity (ppm)',
    },
    status: { low: 'low', inRange: 'in range', high: 'high' },
    decrease: (name) => `Decrease ${name}`,
    increase: (name) => `Increase ${name}`,
    ideal: (min, max) => `Ideal: ${min} to ${max}`,
    errors: {
      empty: 'Type a value.',
      notANumber: 'Type a number, zero or more.',
      phOutOfRange: 'pH goes from 0 to 14.',
    },
  },
});
