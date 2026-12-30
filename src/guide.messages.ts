import { defineMessages } from './i18n.tsx';

// The procedure of `R-17` in `docs/DOSING.md`, without its sources.
interface Messages {
  open: string;
  title: string;
  steps: string[];
  calculate: string;
  alwaysTitle: string;
  always: string[];
  safetyTitle: string;
}

export const guideMessages = defineMessages<Messages>({
  'pt-BR': {
    open: 'Água verde?',
    title: 'Água verde',
    calculate: 'Calcular as doses',
    steps: [
      'Não nade até a água ficar clara a ponto de ver o fundo, com cloro livre de 1 a 3 ppm e pH de 7,2 a 7,6.',
      'Limpe primeiro: retire folhas e sujeira com a peneira e depois escove as paredes e o fundo.',
      'Teste o pH e, se puder, a alcalinidade total; o cloro livre provavelmente vai dar zero. Corrija a alcalinidade e o pH antes do cloro, que sem isso funciona mal.',
      'À noite, faça a supercloração com hipoclorito de cálcio ou cloro líquido, nunca com cloro estabilizado ou pastilhas.',
      'Deixe o filtro ligado sem parar e faça a retrolavagem ou limpe o filtro com frequência.',
      'Teste de novo e repita a supercloração até o cloro permanecer na água. Muitas vezes uma dose não basta.',
      'Aspire o que assentar no fundo. Se a água estiver turva, um clarificante ou floculante pode ajudar: siga o rótulo.',
    ],
    alwaysTitle: 'Sempre',
    always: [
      'Nunca misture produtos e coloque um de cada vez.',
      'Nunca esvazie a piscina inteira.',
      'Se depois de vários dias ainda não der para ver o fundo, ou se houver lodo ou larvas, pense em chamar um serviço de piscinas e trocar parte da água. As larvas podem ser do mosquito da dengue: agentes de saúde tratam piscinas que as têm.',
    ],
    safetyTitle: 'Cuidados com os produtos',
  },
  en: {
    open: 'Green water?',
    title: 'Green water',
    calculate: 'Calculate the doses',
    steps: [
      'Do not swim until the water is clear enough to see the bottom, free chlorine is 1 to 3 ppm and pH is 7.2 to 7.6.',
      'Clean first: net out leaves and debris, then brush the walls and floor.',
      'Test pH and, if possible, total alkalinity; free chlorine will probably read zero. Correct alkalinity and pH before chlorine, which works poorly otherwise.',
      'In the evening, shock with calcium hypochlorite or liquid chlorine, never stabilised chlorine or tablets.',
      'Keep the filter running continuously, and backwash or clean it often.',
      'Test again and repeat the shock until chlorine stays in the water. One dose is often not enough.',
      'Vacuum what settles. For cloudy water a clarifier or flocculant can help: follow its label.',
    ],
    alwaysTitle: 'Always',
    always: [
      'Never mix products, and add one at a time.',
      'Never empty the whole pool.',
      'If the bottom is still not visible after several days, or there is sludge or larvae, consider a pool service and replacing part of the water. Larvae may be the dengue mosquito’s: health workers treat pools that have them.',
    ],
    safetyTitle: 'Product safety',
  },
});
