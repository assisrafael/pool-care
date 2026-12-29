import { defineMessages } from './i18n.tsx';

export const productsMessages = defineMessages({
  'pt-BR': {
    title: 'Seus produtos',
    intro:
      'Escolha os produtos que você costuma comprar. A escolha fica salva neste aparelho. As concentrações são as típicas: confira o rótulo.',
    groups: {
      chlorine: 'Cloro',
      phUp: 'Subir o pH',
      phDown: 'Baixar o pH e a alcalinidade',
      alkalinityUp: 'Subir a alcalinidade',
      hardnessUp: 'Subir a dureza cálcica',
      cyaUp: 'Estabilizante de cloro',
    },
    noChoice: (name: string) => `Sem escolha: usar o padrão (${name})`,
    usingDefault: (name: string) => `Usando o produto padrão: ${name}`,
    strength: (percent: string) => `Concentração: ${percent}`,
    chlorineStrength: (percent: string) => `Cloro disponível: ${percent}`,
    atLeast: (percent: string) => `no mínimo ${percent}`,
    about: (percent: string) => `cerca de ${percent}`,
    unpublished: 'não informada pelo fabricante',
    open: 'Escolher produtos',
    back: 'Voltar',
  },
  en: {
    title: 'Your products',
    intro:
      'Choose the products you usually buy. The choice is saved on this device. Strengths are typical ones: check the label.',
    groups: {
      chlorine: 'Chlorine',
      phUp: 'Raise pH',
      phDown: 'Lower pH and alkalinity',
      alkalinityUp: 'Raise alkalinity',
      hardnessUp: 'Raise calcium hardness',
      cyaUp: 'Chlorine stabiliser',
    },
    noChoice: (name: string) => `No choice: use the default (${name})`,
    usingDefault: (name: string) => `Using the default product: ${name}`,
    strength: (percent: string) => `Strength: ${percent}`,
    chlorineStrength: (percent: string) => `Available chlorine: ${percent}`,
    atLeast: (percent: string) => `at least ${percent}`,
    about: (percent: string) => `about ${percent}`,
    unpublished: 'not published by the maker',
    open: 'Choose products',
    back: 'Back',
  },
});
