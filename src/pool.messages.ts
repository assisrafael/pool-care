import { defineMessages } from './i18n.tsx';

export const poolMessages = defineMessages({
  'pt-BR': {
    title: 'Sua piscina',
    firstUse: 'Descreva sua piscina uma vez. Os dados ficam salvos neste aparelho.',
    shape: 'Formato',
    shapes: {
      rectangle: 'Retangular',
      round: 'Redonda',
      oval: 'Oval',
      litres: 'Sei o volume em litros',
    },
    fields: {
      length: 'Comprimento (m)',
      width: 'Largura (m)',
      diameter: 'Diâmetro (m)',
      shallow: 'Profundidade da água na parte rasa (m)',
      deep: 'Profundidade da água na parte funda (m)',
      litres: 'Volume (litros)',
    },
    errors: {
      missing: 'Preencha este campo.',
      invalid: 'Digite um número maior que zero.',
      shallower: 'Não pode ser menor que a profundidade da parte rasa.',
    },
    volume: 'Volume',
    litresUnit: 'litros',
    noVolume: 'Preencha os campos para ver o volume.',
    save: 'Salvar',
    cancel: 'Cancelar',
    edit: 'Editar piscina',
  },
  en: {
    title: 'Your pool',
    firstUse: 'Describe your pool once. It is saved on this device.',
    shape: 'Shape',
    shapes: {
      rectangle: 'Rectangle',
      round: 'Round',
      oval: 'Oval',
      litres: 'I know the volume in litres',
    },
    fields: {
      length: 'Length (m)',
      width: 'Width (m)',
      diameter: 'Diameter (m)',
      shallow: 'Water depth at the shallow end (m)',
      deep: 'Water depth at the deep end (m)',
      litres: 'Volume (litres)',
    },
    errors: {
      missing: 'Fill in this field.',
      invalid: 'Enter a number greater than zero.',
      shallower: 'Cannot be less than the shallow end depth.',
    },
    volume: 'Volume',
    litresUnit: 'litres',
    noVolume: 'Fill in the fields to see the volume.',
    save: 'Save',
    cancel: 'Cancel',
    edit: 'Edit pool',
  },
});
