import type { CatalogueId } from './dosing/catalogue.ts';
import { defineMessages } from './i18n.tsx';
import type { GuideGroup } from './products.storage.ts';

// The procedure of `R-17` in `docs/DOSING.md`, without its sources. The steps of each product are
// its label's (`docs/PRODUCTS.md`), changed where `R-17` is stricter: nothing is added together,
// chlorine keeps its gap and a flocculant is vacuumed to drain.

/** The products the guide doses: the shock algaecides and the flocculants. */
export type GuideProductId = Extract<
  CatalogueId,
  | `PROD-${string}-ALGCHOQUE`
  | 'PROD-GENCO-GENPOOL'
  | `PROD-${string}FLOC`
  | `PROD-${string}-SULFATO`
  | 'PROD-HTH-AGUATURVA'
>;

interface Messages {
  open: string;
  /** On the home row: when to use the guide. */
  when: string;
  title: string;
  steps: string[];
  calculate: string;
  alwaysTitle: string;
  always: string[];
  pick: Record<GuideGroup, string>;
  none: string;
  drainNeeded: string;
  labelDose: (rate: string, unit: string, volume: string) => string;
  range: (low: string, high: string) => string;
  phRaiser: (amount: string) => string;
  cautions: Record<GuideGroup, string[]>;
  copper: string;
  labelSteps: string;
  productSteps: Record<GuideProductId, string[]>;
}

export const guideMessages = defineMessages<Messages>({
  'pt-BR': {
    open: 'Água verde?',
    when: 'Água ficou verde: recuperação passo a passo',
    title: 'Água verde',
    calculate: 'Calcular as doses',
    steps: [
      'Não nade até a água ficar clara a ponto de ver o fundo, com cloro livre de 1 a 3 ppm e pH de 7,2 a 7,6.',
      'Limpe primeiro: retire folhas e sujeira com a peneira e depois escove as paredes e o fundo.',
      'Teste o pH e, se puder, a alcalinidade total; o cloro livre provavelmente vai dar zero. Corrija a alcalinidade e o pH antes do cloro, que sem isso funciona mal.',
      'À noite, faça a supercloração com hipoclorito de cálcio ou cloro líquido, nunca com cloro estabilizado ou pastilhas.',
      'Deixe o filtro ligado sem parar e faça a retrolavagem ou limpe o filtro com frequência.',
      'Teste de novo e repita a supercloração até o cloro permanecer na água. Muitas vezes uma dose não basta.',
      'Opcional: algicida. Quando o cloro permanecer na água e o cloro livre estiver abaixo de 5 ppm, com pelo menos 12 horas de intervalo do cloro, um algicida de choque pode ajudar. Ele não substitui o cloro.',
      'Aspire o que assentar no fundo. Se a água estiver turva, um clarificante ou floculante pode ajudar: siga o rótulo. O floculante entra aqui, depois do algicida, se usar um, e exige um filtro com a posição drenar.',
    ],
    alwaysTitle: 'Sempre',
    always: [
      'Nunca esvazie a piscina inteira.',
      'Se depois de vários dias ainda não der para ver o fundo, ou se houver lodo ou larvas, pense em chamar um serviço de piscinas e trocar parte da água. As larvas podem ser do mosquito da dengue: agentes de saúde tratam piscinas que as têm.',
    ],
    pick: { algaecide: 'Seu algicida', flocculant: 'Seu floculante' },
    none: 'Nenhum escolhido',
    drainNeeded:
      'A floculação exige um filtro com a posição drenar e um meio de aspirar o fundo (aspirador manual). Filtro de cartucho não serve, a não ser que possa ser desviado. Sem os dois, não flocule: continue filtrando e limpando o filtro.',
    labelDose: (rate, unit, volume) => `Dose do rótulo: ${rate} ${unit}/m³, para ${volume} m³.`,
    range: (low, high) => `A faixa do rótulo vai de ${low} a ${high}.`,
    phRaiser: (amount) =>
      `O rótulo pede também ${amount} de elevador de pH, aplicado depois, nunca junto.`,
    cautions: {
      algaecide: [
        'Não use mais que essa dose. O rótulo do produto que você tem prevalece.',
        'Intervalo do cloro: pelo menos 12 horas depois da última dose de cloro, e nada de cloro por pelo menos 12 horas depois do algicida. Se o rótulo pedir mais tempo, siga o rótulo.',
        'Nunca coloque nem misture com cloro ou floculante: nem na piscina ao mesmo tempo, nem em balde ou dosador.',
      ],
      flocculant: [
        'O rótulo do produto que você tem prevalece.',
        'Só quando o cloro permanecer na água e ela continuar turva. Espere o novo teste depois da última dose de cloro: pelo menos 4 horas após uma supercloração, ou 2 horas após outra dose. Depois de um algicida, espere pelo menos 12 horas e até terminar a filtração, o descanso e a aspiração dele. Se o rótulo pedir mais tempo, siga o rótulo.',
        'Nunca coloque nem misture com cloro ou algicida: nem na piscina ao mesmo tempo, nem em balde ou dosador.',
        'Ninguém nada até o sedimento ser aspirado, passar o tempo do rótulo e a água atender ao primeiro passo.',
      ],
    },
    copper:
      'Este algicida tem cobre, que pode manchar paredes e fundo. Com água de poço, metais na água ou manchas de metal, use um sem cobre.',
    labelSteps: 'Passos do rótulo',
    productSteps: {
      'PROD-HTH-ALGCHOQUE': [
        'Teste e ajuste a água. Escove paredes e fundo.',
        'Coloque o produto e deixe recircular por 6 horas.',
        'Desligue a bomba e deixe descansar de 8 a 12 horas.',
        'Aspire no modo drenar e complete o nível.',
        'Cloro só depois do intervalo acima, com o filtro ligado.',
      ],
      'PROD-GENCO-ALGCHOQUE': [
        'Ajuste o pH para 7,4 a 7,6.',
        'Coloque o produto e filtre ou recircule de 30 a 60 minutos.',
        'Quando as algas morrerem, escove e retire-as aspirando ou filtrando.',
        'Nadar: 30 minutos pelo rótulo, mas só quando a água atender ao primeiro passo.',
      ],
      'PROD-GENCO-GENPOOL': [
        'Coloque direto na água e filtre ou recircule de 30 a 60 minutos.',
        'Quando as algas morrerem, escove e retire-as aspirando ou filtrando.',
        'Nadar: 30 minutos pelo rótulo, mas só quando a água atender ao primeiro passo.',
      ],
      'PROD-HIDROALL-ALGCHOQUE': [
        'Ajuste a alcalinidade para 80 a 120 ppm e o pH para 7,2 a 7,6.',
        'Dilua em meio balde de água da piscina e espalhe com o filtro em recircular.',
        'O rótulo manda juntar um floculante: não junte.',
        'Filtre por 3 horas, desligue e espere 8 horas.',
        'Aspire no modo drenar. Só depois a piscina pode ser usada.',
      ],
      'PROD-HIDROAZUL-ALGCHOQUE': [
        'Ajuste a alcalinidade para 80 a 120 ppm e o pH para 7,4 a 7,6.',
        'Dilua em um balde com água da piscina e espalhe pela superfície.',
        'Recircule por cerca de 1 hora.',
        'Desligue a bomba e deixe descansar 12 horas. O rótulo cita um decantante: não coloque junto.',
        'Aspire no modo drenar.',
      ],
      'PROD-HTH-MAXFLOC': [
        'Ajuste a alcalinidade para 80 a 120 ppm e o pH para 7,0 a 7,4.',
        'Ligue a recirculação e coloque o produto.',
        'Filtre por 6 horas.',
        'Desligue a bomba e deixe descansar 12 horas.',
        'Aspire no modo drenar. Nadar: 1 hora pelo rótulo, e só depois de aspirar.',
      ],
      'PROD-HTH-AGUATURVA': [
        'Teste e ajuste a água.',
        'Ligue a recirculação, coloque o produto e recircule de 5 a 10 minutos.',
        'Desligue a bomba e deixe descansar 12 horas.',
        'Aspire no modo drenar e complete o nível.',
        'Cloro só depois de aspirar, com o filtro ligado.',
      ],
      'PROD-GENCO-GENFLOC': [
        'Faça a retrolavagem se precisar e ligue o filtro.',
        'Dilua em um balde e espalhe pela piscina.',
        'Filtre de 6 a 8 horas.',
        'Aspire o fundo no modo drenar.',
      ],
      'PROD-GENCO-SULFATO': [
        'Ajuste a alcalinidade para 80 a 120 ppm e a dureza cálcica para 200 a 400 ppm. Se o pH estiver fora de 7,2 a 7,8, leve-o a 7,4 a 7,6.',
        'Dissolva em um balde e aplique com a bomba desligada.',
        'Depois, aplique a pH+ MAIS Barrilha já dissolvida.',
        'Deixe descansar de 6 a 12 horas.',
        'Aspire no modo drenar.',
      ],
      'PROD-HIDROALL-HIDROFLOC': [
        'Ajuste a alcalinidade para 80 a 120 ppm e o pH para 7,2 a 7,6.',
        'Dilua em meio balde de água da piscina e espalhe com o filtro em recircular.',
        'Filtre por 1 hora, desligue e espere a sujeira assentar.',
        'Aspire no modo drenar. Só depois a piscina pode ser usada.',
      ],
      'PROD-HIDROALL-SULFATO': [
        'Ajuste a alcalinidade para 80 a 120 ppm e o pH para 7,2 a 7,6.',
        'Dilua em meio balde de água da piscina e espalhe com o filtro em recircular.',
        'Depois, coloque o elevador de pH já diluído.',
        'Filtre por 3 horas, desligue e espere a sujeira assentar.',
        'Aspire no modo drenar e corrija o pH e o cloro livre.',
      ],
      'PROD-SUALL-SULFATO': [
        'Corrija a alcalinidade (80 a 120 ppm) e o pH (7,2 a 7,6).',
        'Com o filtro em recircular, dissolva em cerca de 10 L de água da piscina (produto na água, nunca água no produto) e coloque na piscina.',
        'Recircule por pelo menos 1 hora.',
        'Desligue a bomba e deixe descansar 12 horas.',
        'Aspire no modo drenar e complete o nível.',
        'Corrija a alcalinidade, o pH e o cloro livre (1 a 3 ppm).',
      ],
    },
  },
  en: {
    open: 'Green water?',
    when: 'Water turned green: step-by-step recovery',
    title: 'Green water',
    calculate: 'Calculate the doses',
    steps: [
      'Do not swim until the water is clear enough to see the bottom, free chlorine is 1 to 3 ppm and pH is 7.2 to 7.6.',
      'Clean first: net out leaves and debris, then brush the walls and floor.',
      'Test pH and, if possible, total alkalinity; free chlorine will probably read zero. Correct alkalinity and pH before chlorine, which works poorly otherwise.',
      'In the evening, shock with calcium hypochlorite or liquid chlorine, never stabilised chlorine or tablets.',
      'Keep the filter running continuously, and backwash or clean it often.',
      'Test again and repeat the shock until chlorine stays in the water. One dose is often not enough.',
      'Optional: algaecide. Once chlorine stays in the water and free chlorine is below 5 ppm, at least 12 hours from chlorine, a shock algaecide can help. It does not replace chlorine.',
      'Vacuum what settles. For cloudy water a clarifier or flocculant can help: follow its label. A flocculant goes here, after any algaecide, and needs a filter with a drain position.',
    ],
    alwaysTitle: 'Always',
    always: [
      'Never empty the whole pool.',
      'If the bottom is still not visible after several days, or there is sludge or larvae, consider a pool service and replacing part of the water. Larvae may be the dengue mosquito’s: health workers treat pools that have them.',
    ],
    pick: { algaecide: 'Your algaecide', flocculant: 'Your flocculant' },
    none: 'None picked',
    drainNeeded:
      'Flocculation needs a filter with a drain position and a way to vacuum the bottom (a manual vacuum). A cartridge filter will not do unless it can be bypassed. Without both, do not flocculate: keep filtering and cleaning the filter.',
    labelDose: (rate, unit, volume) => `Label dose: ${rate} ${unit}/m³, for ${volume} m³.`,
    range: (low, high) => `The label’s range is ${low} to ${high}.`,
    phRaiser: (amount) =>
      `The label also asks for ${amount} of pH raiser, added afterwards, never together.`,
    cautions: {
      algaecide: [
        'Never use more than this dose. The label of the product you have wins.',
        'Gap from chlorine: at least 12 hours after the last chlorine dose, and no chlorine for at least 12 hours after the algaecide. If the label asks for longer, follow the label.',
        'Never add or mix it with chlorine or a flocculant: not in the pool at the same time, in a bucket or in a feeder.',
      ],
      flocculant: [
        'The label of the product you have wins.',
        'Only once chlorine stays in the water and it is still cloudy. Wait for the retest after the last chlorine dose: at least 4 hours after a shock, or 2 hours after another dose. After an algaecide, wait at least 12 hours and until its filtering, rest and vacuuming are done. If the label asks for longer, follow the label.',
        'Never add or mix it with chlorine or an algaecide: not in the pool at the same time, in a bucket or in a feeder.',
        'Nobody swims until the sediment is vacuumed, the label’s wait is over and the water meets the first step.',
      ],
    },
    copper:
      'This algaecide has copper, which can stain walls and floor. With well water, metals in the water or metal stains, use a copper-free one.',
    labelSteps: 'Steps from the label',
    productSteps: {
      'PROD-HTH-ALGCHOQUE': [
        'Test and adjust the water. Brush walls and floor.',
        'Add the product and recirculate for 6 hours.',
        'Turn the pump off and let it rest for 8 to 12 hours.',
        'Vacuum to drain and top up.',
        'Chlorine only after the gap above, with the filter on.',
      ],
      'PROD-GENCO-ALGCHOQUE': [
        'Set pH to 7.4 to 7.6.',
        'Add the product and filter or recirculate for 30 to 60 minutes.',
        'When the algae die, brush and remove them by vacuuming or filtering.',
        'Swimming: 30 minutes on the label, but only once the water meets the first step.',
      ],
      'PROD-GENCO-GENPOOL': [
        'Add straight to the water and filter or recirculate for 30 to 60 minutes.',
        'When the algae die, brush and remove them by vacuuming or filtering.',
        'Swimming: 30 minutes on the label, but only once the water meets the first step.',
      ],
      'PROD-HIDROALL-ALGCHOQUE': [
        'Set alkalinity to 80 to 120 ppm and pH to 7.2 to 7.6.',
        'Dilute in half a bucket of pool water and spread with the filter on recirculate.',
        'The label says to add a flocculant with it: do not.',
        'Filter for 3 hours, turn off and wait 8 hours.',
        'Vacuum to drain. Only then may the pool be used.',
      ],
      'PROD-HIDROAZUL-ALGCHOQUE': [
        'Set alkalinity to 80 to 120 ppm and pH to 7.4 to 7.6.',
        'Dilute in a bucket of pool water and spread over the surface.',
        'Recirculate for about 1 hour.',
        'Turn the pump off and let it rest for 12 hours. The label mentions a settling product: do not add it with this one.',
        'Vacuum to drain.',
      ],
      'PROD-HTH-MAXFLOC': [
        'Set alkalinity to 80 to 120 ppm and pH to 7.0 to 7.4.',
        'Start recirculating and add the product.',
        'Filter for 6 hours.',
        'Turn the pump off and let it rest for 12 hours.',
        'Vacuum to drain. Swimming: 1 hour on the label, and only after vacuuming.',
      ],
      'PROD-HTH-AGUATURVA': [
        'Test and adjust the water.',
        'Start recirculating, add the product and recirculate for 5 to 10 minutes.',
        'Turn the pump off and let it rest for 12 hours.',
        'Vacuum to drain and top up.',
        'Chlorine only after vacuuming, with the filter on.',
      ],
      'PROD-GENCO-GENFLOC': [
        'Backwash if needed and turn the filter on.',
        'Dilute in a bucket and spread over the pool.',
        'Filter for 6 to 8 hours.',
        'Vacuum the bottom to drain.',
      ],
      'PROD-GENCO-SULFATO': [
        'Set alkalinity to 80 to 120 ppm and calcium hardness to 200 to 400 ppm. If pH is outside 7.2 to 7.8, set it to 7.4 to 7.6.',
        'Dissolve in a bucket and apply with the pump off.',
        'Then apply the pH+ MAIS Barrilha, dissolved.',
        'Let it settle for 6 to 12 hours.',
        'Vacuum to drain.',
      ],
      'PROD-HIDROALL-HIDROFLOC': [
        'Set alkalinity to 80 to 120 ppm and pH to 7.2 to 7.6.',
        'Dilute in half a bucket of pool water and spread with the filter on recirculate.',
        'Filter for 1 hour, turn off and wait for the dirt to settle.',
        'Vacuum to drain. Only then may the pool be used.',
      ],
      'PROD-HIDROALL-SULFATO': [
        'Set alkalinity to 80 to 120 ppm and pH to 7.2 to 7.6.',
        'Dilute in half a bucket of pool water and spread with the filter on recirculate.',
        'Then add the pH raiser, diluted.',
        'Filter for 3 hours, turn off and wait for the dirt to settle.',
        'Vacuum to drain and correct pH and free chlorine.',
      ],
      'PROD-SUALL-SULFATO': [
        'Correct alkalinity (80 to 120 ppm) and pH (7.2 to 7.6).',
        'With the filter on recirculate, dissolve in about 10 L of pool water (product into water, never water into product) and add it to the pool.',
        'Recirculate for at least 1 hour.',
        'Turn the pump off and let it rest for 12 hours.',
        'Vacuum to drain and top up.',
        'Correct alkalinity, pH and free chlorine (1 to 3 ppm).',
      ],
    },
  },
});
