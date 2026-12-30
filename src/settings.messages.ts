import { defineMessages } from './i18n.tsx';

export const settingsMessages = defineMessages({
  'pt-BR': {
    title: 'Configurações',
    language: 'Idioma',
    theme: 'Tema',
    themes: { auto: 'Auto', light: 'Claro', dark: 'Escuro' },
    pool: 'Minha piscina',
    noPool: 'Ainda não cadastrada.',
    products: 'Meus produtos',
    about: 'Sobre',
    aboutText: 'As doses são estimativas: siga o rótulo do produto e teste a água de novo.',
    version: 'Versão',
    unknownVersion: 'desconhecida',
  },
  en: {
    title: 'Settings',
    language: 'Language',
    theme: 'Theme',
    themes: { auto: 'Auto', light: 'Light', dark: 'Dark' },
    pool: 'My pool',
    noPool: 'Not set up yet.',
    products: 'My products',
    about: 'About',
    aboutText: 'Doses are estimates: follow the product label and retest the water.',
    version: 'Version',
    unknownVersion: 'unknown',
  },
});
