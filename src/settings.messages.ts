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
    history: 'Histórico',
    about: 'Sobre',
    aboutText: 'As doses são estimativas: siga o rótulo do produto e teste a água de novo.',
    notAffiliated:
      'Este aplicativo não é afiliado, patrocinado nem endossado pelos fabricantes. Marcas e nomes de produtos servem apenas para identificá-los.',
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
    history: 'History',
    about: 'About',
    aboutText: 'Doses are estimates: follow the product label and retest the water.',
    notAffiliated:
      'This app is not affiliated with, sponsored or endorsed by the makers. Brand and product names are used only to identify the products.',
    version: 'Version',
    unknownVersion: 'unknown',
  },
});
