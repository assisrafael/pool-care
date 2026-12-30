import { defineMessages } from './i18n.tsx';

export const productsMessages = defineMessages({
  'pt-BR': {
    title: 'Seus produtos',
    intro:
      'Marque todos os produtos que você tem em casa. Onde nada for marcado, o plano de doses usa o padrão; com mais de um marcado, usa o primeiro que você marcou. A escolha fica salva neste aparelho. Confira sempre o rótulo.',
    groups: {
      chlorine: 'Cloro',
      phUp: 'Subir o pH',
      phDown: 'Baixar o pH e a alcalinidade',
      alkalinityUp: 'Subir a alcalinidade',
      hardnessUp: 'Subir a dureza cálcica',
      cyaUp: 'Estabilizante de cloro',
      algaecide: 'Algicida',
      flocculant: 'Floculante',
    },
    defaultChoice: (name: string) => `Padrão: ${name}`,
    andMore: (name: string, count: number) => `${name} e mais ${count}`,
    noneTicked: 'Nenhum marcado',
    guideOnly: 'Para o guia de água verde. Não entra no plano de doses.',
    strength: (percent: string) => `Concentração: ${percent}`,
    chlorineStrength: (percent: string) => `Cloro disponível: ${percent}`,
    atLeast: (percent: string) => `no mínimo ${percent}`,
    about: (percent: string) => `cerca de ${percent}`,
    unpublished: 'não informada pelo fabricante',
  },
  en: {
    title: 'Your products',
    intro:
      'Tick every product you have at home. Where nothing is ticked, the dose plan uses the default; with more than one ticked, it uses the one you ticked first. Your ticks are saved on this device. Always check the label.',
    groups: {
      chlorine: 'Chlorine',
      phUp: 'Raise pH',
      phDown: 'Lower pH and alkalinity',
      alkalinityUp: 'Raise alkalinity',
      hardnessUp: 'Raise calcium hardness',
      cyaUp: 'Chlorine stabiliser',
      algaecide: 'Algaecide',
      flocculant: 'Flocculant',
    },
    defaultChoice: (name: string) => `Default: ${name}`,
    andMore: (name: string, count: number) => `${name} and ${count} more`,
    noneTicked: 'None ticked',
    guideOnly: 'For the green water guide. Not part of the dose plan.',
    strength: (percent: string) => `Strength: ${percent}`,
    chlorineStrength: (percent: string) => `Available chlorine: ${percent}`,
    atLeast: (percent: string) => `at least ${percent}`,
    about: (percent: string) => `about ${percent}`,
    unpublished: 'not published by the maker',
  },
});
