import type { Way } from './dosing/dose.ts';
import type { Frequency, RoutineBlock } from './dosing/upkeep.ts';
import type { Advice, InputError, Note, SafetyId, StepKind, Value } from './dosing/plan.ts';
import { defineMessages } from './i18n.tsx';

interface Messages {
  open: string;
  titles: Record<'freeChlorine' | 'ph' | 'alkalinity' | 'others', string>;
  fields: Record<'cya' | 'hardness' | 'fillHardness', string>;
  optional: (label: string) => string;
  afterAcidPart: string;
  afterPhPart: string;
  shock: string;
  shockHint: string;
  shockNoSwimming: (hours: number) => string;
  errors: Record<Exclude<InputError['reason'], 'notPositive'>, string>;
  next: string;
  skip: string;
  skipped: string;
  /** For the alkalinity screen, whose title already names it. */
  skippedHere: string;
  enterValue: string;
  submit: string;
  plan: string;
  estimate: string;
  nothing: string;
  advice: Record<Advice, string>;
  /** The chlorine that keeps good water good (`R-24`). */
  routine: {
    title: string;
    every: Record<Frequency, string>;
    frequencyNotSaid: string;
    none: string;
    blocked: Record<RoutineBlock, string>;
    tablets: (count: number, grams: number) => string;
    lasts: (from: number, to: number) => string;
    feeder: string;
    heated: (percent: number) => string;
    /** Records the dose. */
    added: string;
    tabletsField: string;
    tabletsError: string;
    tabletCount: (count: number) => string;
    saved: (amount: string) => string;
    notSaved: string;
  };
  noSwimming: string;
  retestAll: string;
  steps: Record<StepKind, string>;
  stepNumber: (step: number) => string;
  details: string;
  detailsAndSafety: string;
  /** Leaves the plan; not to be mistaken for marking a step done. */
  leave: string;
  /** Marks the next step done. */
  markDone: string;
  doneAt: (when: string) => string;
  retestAt: (when: string) => string;
  undo: string;
  recorded: string;
  notRecorded: string;
  changeAmount: string;
  enterAmount: string;
  amountField: (unit: string) => string;
  amountError: string;
  saveAmount: string;
  cancel: string;
  allDone: string;
  /** The treatment in progress: the plan kept on the phone. */
  inProgress: string;
  /** Opens the plan from home. */
  continueTreatment: string;
  end: string;
  endQuestion: string;
  keep: string;
  replaceQuestion: string;
  replace: string;
  /** Opens the reading screens during a treatment. */
  retestOpen: string;
  product: string;
  /** Which figures the amount of a real product comes from. */
  ways: Record<Way, string>;
  switchProduct: string;
  amount: string;
  amountLater: string;
  drain: (percent: string, cubicMetres: string) => string;
  drainUnknown: string;
  wait: string;
  hours: (hours: number) => string;
  afterRefill: (hours: number) => string;
  orNextDay: (hours: number) => string;
  retest: string;
  retestNextDay: string;
  values: Record<Value, string>;
  notes: Record<Note, string>;
  warningsTitle: string;
  warnings: Record<SafetyId, string>;
  /** Shown on the step itself, without opening its details. */
  shortWarnings: Record<'SAFE-2' | 'SAFE-3', string>;
}

export const readingsMessages = defineMessages<Messages>({
  'pt-BR': {
    open: 'Testar a água',
    titles: {
      freeChlorine: 'Cloro livre',
      ph: 'pH',
      alkalinity: 'Alcalinidade total',
      others: 'Outros dados',
    },
    fields: {
      cya: 'Ácido cianúrico (ppm)',
      hardness: 'Dureza cálcica (ppm)',
      fillHardness: 'Dureza cálcica da água de reposição (ppm)',
    },
    optional: (label) => `${label} – opcional`,
    afterAcidPart: 'Acabei de colocar uma parte do redutor de alcalinidade',
    afterPhPart: 'Acabei de colocar uma parte do redutor de pH',
    shock: 'Quero fazer uma supercloração (tratamento de choque)',
    shockHint: 'Depois de colocar a dose de supercloração, desmarque esta opção.',
    shockNoSwimming: (hours) =>
      `Não nade. Espere ${hours} h e teste o cloro livre. Só volte a nadar com cloro livre de 1 a 3 ppm e pH de 7,2 a 7,6: isso pode levar mais tempo.`,
    errors: {
      missing: 'Preencha este campo.',
      notANumber: 'Digite um número, zero ou maior.',
      negative: 'Digite um número, zero ou maior.',
      phOutOfRange: 'O pH vai de 0 a 14.',
    },
    next: 'Continuar',
    skip: 'Pular: não testei a alcalinidade',
    skipped: 'Alcalinidade total: pulada, sem valor informado.',
    skippedHere: 'Pulada, sem valor informado.',
    enterValue: 'Informar a alcalinidade',
    submit: 'Ver o plano',
    plan: 'O que fazer',
    estimate:
      'As doses são estimativas. Siga o rótulo do produto (inclusive um tempo de espera maior) e teste a água de novo.',
    nothing: 'Não é preciso adicionar nada.',
    routine: {
      title: 'Cloro de rotina, para manter a água assim',
      every: { day: 'Todo dia.', otherDay: 'Dia sim, dia não.', week: 'Toda semana.' },
      frequencyNotSaid: 'O rótulo não diz com que frequência.',
      none: 'Este cloro não tem dose de rotina publicada.',
      blocked: {
        chlorineHigh: 'Cloro livre alto: não coloque mais cloro e não nade até voltar à faixa.',
        cyaHigh: 'Ácido cianúrico alto: não coloque cloro estabilizado.',
        hardnessHigh: 'Dureza cálcica alta: não coloque hipoclorito de cálcio.',
      },
      tablets: (count, grams) => `${count === 1 ? 'pastilha' : 'pastilhas'} de ${grams} g`,
      lasts: (from, to) => `Uma pastilha dura de ${from} a ${to} dias.`,
      feeder: 'Use um flutuador ou dosador automático: nunca jogue a pastilha direto na piscina.',
      heated: (percent) => `Piscina aquecida: o rótulo pede ${percent}% a mais.`,
      added: 'Já adicionei',
      tabletsField: 'Número de pastilhas',
      tabletsError: 'Digite um número inteiro de pastilhas, a partir de 1.',
      tabletCount: (count) => `${count} ${count === 1 ? 'pastilha' : 'pastilhas'}`,
      saved: (amount) => `Dose salva no histórico: ${amount}.`,
      notSaved: 'Não foi possível salvar a dose neste aparelho.',
    },
    advice: {
      chlorineHigh: 'Cloro livre alto: não coloque mais cloro e não nade até voltar à faixa.',
      cyaHigh: 'Ácido cianúrico alto: não use cloro estabilizado.',
      hardnessHigh: 'Dureza cálcica alta: prefira cloro sem cálcio.',
      liquidForHardness:
        'Dureza cálcica alta: este plano usa cloro líquido, e não hipoclorito de cálcio, que colocaria mais cálcio.',
      chlorineHighShock:
        'Cloro livre alto: o cloro deste plano é para a supercloração. Não nade até voltar à faixa.',
      drainCannotReach:
        'A água de reposição já tem o valor desejado ou mais: trocar água não resolve.',
      testFillHardness:
        'Teste a dureza cálcica da água de reposição e volte para digitar o valor e saber quanto trocar.',
      shockMeasureCya: 'Meça o ácido cianúrico para acertar a supercloração.',
      chlorineProductReplaced:
        'O cloro escolhido não serve para este caso: o plano usa cloro granulado (hipoclorito de cálcio).',
      chlorineProductReplacedLiquid:
        'O cloro escolhido não serve para este caso: o plano usa cloro líquido.',
      measureAlkalinity:
        'Meça a alcalinidade total, principalmente se o pH não se estabilizar. Depois digite o valor e veja o plano de novo.',
    },
    noSwimming:
      'Não nade até terminar o plano, com cloro livre de 1 a 3 ppm e pH de 7,2 a 7,6. Depois de redutor ou elevador de pH líquido, espere pelo menos 1 hora.',
    retestAll:
      'Faça um passo de cada vez. Depois de cada um, teste a água e digite os novos valores: o plano e as quantidades são recalculados.',
    steps: {
      drain: 'Trocar parte da água',
      raisePh: 'Subir o pH',
      lowerAlkalinity: 'Baixar a alcalinidade',
      raiseAlkalinity: 'Subir a alcalinidade',
      lowerPh: 'Baixar o pH',
      chlorine: 'Colocar cloro',
      shock: 'Supercloração',
      wait: 'Não colocar nada: deixar o filtro ligado',
      raiseHardness: 'Subir a dureza cálcica',
      raiseCya: 'Colocar estabilizante de cloro',
    },
    stepNumber: (step) => `Passo ${step}`,
    details: 'Detalhes',
    detailsAndSafety: 'Detalhes e cuidados',
    leave: 'Ir para o início',
    markDone: 'Feito',
    doneAt: (when) => `Feito: ${when}`,
    retestAt: (when) => `Testar de novo: ${when}`,
    undo: 'Desfazer',
    recorded: 'Quantidade colocada',
    notRecorded: 'não informada',
    changeAmount: 'Alterar quantidade',
    enterAmount: 'Informar quantidade',
    amountField: (unit) => `Quantidade colocada (${unit})`,
    amountError: 'Digite um número, 1 ou maior.',
    saveAmount: 'Salvar',
    cancel: 'Cancelar',
    allDone: 'Todos os passos feitos',
    inProgress: 'Tratamento em andamento',
    continueTreatment: 'Continuar o tratamento',
    end: 'Encerrar tratamento',
    endQuestion: 'Encerrar o tratamento? O plano será apagado.',
    keep: 'Manter tratamento',
    replaceQuestion:
      'Há um tratamento em andamento. Um novo teste substitui o plano quando o novo for mostrado.',
    replace: 'Fazer novo teste',
    retestOpen: 'Testar de novo',
    product: 'Produto',
    ways: {
      label: 'Quantidade pela dose do fabricante.',
      strength: 'Quantidade calculada pela concentração do produto.',
    },
    switchProduct: 'Usar outro produto',
    amount: 'Quantidade',
    amountLater: 'calculada depois do novo teste',
    drain: (percent, cubicMetres) => `trocar ${percent} da água (${cubicMetres} m³)`,
    drainUnknown: 'depende da água de reposição',
    wait: 'Espera (com o filtro ligado)',
    hours: (hours) => `${hours} h`,
    afterRefill: (hours) => `${hours} h depois de completar a piscina`,
    orNextDay: (hours) => `${hours} h, ou até o dia seguinte`,
    retest: 'Testar de novo',
    retestNextDay: 'No dia seguinte, testar',
    values: {
      freeChlorine: 'cloro livre',
      ph: 'pH',
      alkalinity: 'alcalinidade',
      cya: 'ácido cianúrico',
      hardness: 'dureza cálcica',
    },
    notes: {
      afterSunset: 'Aplique depois do pôr do sol.',
      dissolveFirst: 'Dissolva antes ou coloque no skimmer com o filtro ligado.',
      drainInStages: 'Troque a água em etapas, testando entre elas.',
      neverDrainWhole: 'Nunca esvazie a piscina inteira.',
      onlyIfPhHigh: 'Só se o pH ainda estiver acima de 7,6 no novo teste.',
    },
    warningsTitle: 'Cuidados',
    shortWarnings: {
      'SAFE-2': 'Cloro e ácido nunca podem se encontrar.',
      'SAFE-3': 'Nunca misture dois tipos de cloro.',
    },
    warnings: {
      'SAFE-1':
        'Nunca misture produtos de piscina, nem em balde, medidor ou dosador: risco de fogo, explosão ou gás tóxico.',
      'SAFE-2':
        'Cloro e ácido (redutores de pH) nunca podem se encontrar fora da água da piscina: liberam gás cloro na hora.',
      'SAFE-3':
        'Nunca misture dois tipos de cloro (estabilizado, hipoclorito de cálcio, líquido): a reação pode ser violenta.',
      'SAFE-4':
        'Mantenha o cloro longe de produtos com amônia, óleo, graxa, álcool e outros materiais que queimam.',
      'SAFE-5': 'Coloque o produto na água, nunca água no produto.',
      'SAFE-6':
        'Um produto de cada vez. Se o rótulo mandar dissolver, use bastante água da piscina em balde limpo, só para esse produto. Despeje líquidos devagar, perto da água.',
      'SAFE-7':
        'Use luvas e óculos ou protetor facial. Não respire pó nem vapores, não fume e lave as mãos depois.',
      'SAFE-8':
        'Na pele ou nos olhos: lave na hora com muita água, por bastante tempo. Nos olhos, procure um médico.',
      'SAFE-9':
        'Guarde na embalagem original, fechada, em lugar seco, ventilado, à sombra, fora do chão e longe de crianças e animais. Cloro e ácidos separados, líquidos abaixo dos sólidos.',
    },
  },
  en: {
    open: 'Test the water',
    titles: {
      freeChlorine: 'Free chlorine',
      ph: 'pH',
      alkalinity: 'Total alkalinity',
      others: 'Other details',
    },
    fields: {
      cya: 'Cyanuric acid (ppm)',
      hardness: 'Calcium hardness (ppm)',
      fillHardness: 'Calcium hardness of the refill water (ppm)',
    },
    optional: (label) => `${label} – optional`,
    afterAcidPart: 'I have just added a part of the alkalinity reducer',
    afterPhPart: 'I have just added a part of the pH reducer',
    shock: 'I want a shock dose (superchlorination)',
    shockHint: 'After adding the shock dose, untick this option.',
    shockNoSwimming: (hours) =>
      `Do not swim. Wait ${hours} h and test free chlorine. Swim again only with free chlorine 1 to 3 ppm and pH 7.2 to 7.6: this can take longer.`,
    errors: {
      missing: 'Fill in this field.',
      notANumber: 'Type a number, zero or more.',
      negative: 'Type a number, zero or more.',
      phOutOfRange: 'pH goes from 0 to 14.',
    },
    next: 'Continue',
    skip: 'Skip: I did not test alkalinity',
    skipped: 'Total alkalinity: skipped, no value entered.',
    skippedHere: 'Skipped, no value entered.',
    enterValue: 'Enter alkalinity',
    submit: 'See the plan',
    plan: 'What to do',
    estimate:
      'Doses are estimates. Follow the product label (including a longer waiting time) and test the water again.',
    nothing: 'Nothing needs to be added.',
    routine: {
      title: 'Routine chlorine, to keep the water this way',
      every: { day: 'Every day.', otherDay: 'Every other day.', week: 'Every week.' },
      frequencyNotSaid: 'The label does not say how often.',
      none: 'This chlorine has no published routine dose.',
      blocked: {
        chlorineHigh:
          'Free chlorine is high: add no chlorine and do not swim until it is in range.',
        cyaHigh: 'Cyanuric acid is high: do not add stabilised chlorine.',
        hardnessHigh: 'Calcium hardness is high: do not add calcium hypochlorite.',
      },
      tablets: (count, grams) => `${count === 1 ? 'tablet' : 'tablets'} of ${grams} g`,
      lasts: (from, to) => `A tablet lasts ${from} to ${to} days.`,
      feeder: 'Use a floating or automatic feeder: never put a tablet straight in the pool.',
      heated: (percent) => `Heated pool: the label asks for ${percent}% more.`,
      added: 'I added it',
      tabletsField: 'Number of tablets',
      tabletsError: 'Type a whole number of tablets, 1 or more.',
      tabletCount: (count) => `${count} ${count === 1 ? 'tablet' : 'tablets'}`,
      saved: (amount) => `Dose saved to the history: ${amount}.`,
      notSaved: 'The dose could not be saved on this device.',
    },
    advice: {
      chlorineHigh: 'Free chlorine is high: add no chlorine and do not swim until it is in range.',
      cyaHigh: 'Cyanuric acid is high: do not use stabilised chlorine.',
      hardnessHigh: 'Calcium hardness is high: prefer chlorine without calcium.',
      liquidForHardness:
        'Calcium hardness is high: this plan uses liquid chlorine, not calcium hypochlorite, which would add more calcium.',
      chlorineHighShock:
        'Free chlorine is high: the chlorine in this plan is for the shock. Do not swim until it is back in range.',
      drainCannotReach:
        'The refill water already has the value aimed for or more: replacing water will not help.',
      testFillHardness:
        'Test the calcium hardness of the refill water then go back and type it to know how much to replace.',
      shockMeasureCya: 'Measure cyanuric acid to get the shock dose right.',
      chlorineProductReplaced:
        'The chosen chlorine is not suited here: the plan uses granular chlorine (calcium hypochlorite).',
      chlorineProductReplacedLiquid:
        'The chosen chlorine is not suited here: the plan uses liquid chlorine.',
      measureAlkalinity:
        'Measure total alkalinity, above all if pH will not settle. Then type it and see the plan again.',
    },
    noSwimming:
      'Do not swim until the plan is finished, with free chlorine 1 to 3 ppm and pH 7.2 to 7.6. After a pH reducer or liquid pH increaser, wait at least 1 hour.',
    retestAll:
      'Do one step at a time. After each one, test the water and type the new values: the plan and the amounts are worked out again.',
    steps: {
      drain: 'Replace part of the water',
      raisePh: 'Raise pH',
      lowerAlkalinity: 'Lower alkalinity',
      raiseAlkalinity: 'Raise alkalinity',
      lowerPh: 'Lower pH',
      chlorine: 'Add chlorine',
      shock: 'Shock dose',
      wait: 'Add nothing: keep the filter running',
      raiseHardness: 'Raise calcium hardness',
      raiseCya: 'Add chlorine stabiliser',
    },
    stepNumber: (step) => `Step ${step}`,
    details: 'Details',
    detailsAndSafety: 'Details and safety',
    leave: 'Go to home',
    markDone: 'Done',
    doneAt: (when) => `Done: ${when}`,
    retestAt: (when) => `Test again: ${when}`,
    undo: 'Undo',
    recorded: 'Amount added',
    notRecorded: 'not recorded',
    changeAmount: 'Change amount',
    enterAmount: 'Enter amount',
    amountField: (unit) => `Amount added (${unit})`,
    amountError: 'Type a number, 1 or more.',
    saveAmount: 'Save',
    cancel: 'Cancel',
    allDone: 'All steps done',
    inProgress: 'Treatment in progress',
    continueTreatment: 'Continue treatment',
    end: 'End treatment',
    endQuestion: 'End the treatment? The plan will be erased.',
    keep: 'Keep treatment',
    replaceQuestion:
      'A treatment is in progress. A new test replaces its plan once the new one is shown.',
    replace: 'Start new test',
    retestOpen: 'Retest',
    product: 'Product',
    ways: {
      label: 'Amount from the maker’s dose figures.',
      strength: 'Amount from the product’s strength.',
    },
    switchProduct: 'Use another product',
    amount: 'Amount',
    amountLater: 'worked out after the retest',
    drain: (percent, cubicMetres) => `replace ${percent} of the water (${cubicMetres} m³)`,
    drainUnknown: 'depends on the refill water',
    wait: 'Wait (with the filter running)',
    hours: (hours) => `${hours} h`,
    afterRefill: (hours) => `${hours} h after refilling`,
    orNextDay: (hours) => `${hours} h, or until the next day`,
    retest: 'Test again',
    retestNextDay: 'The next day, test',
    values: {
      freeChlorine: 'free chlorine',
      ph: 'pH',
      alkalinity: 'alkalinity',
      cya: 'cyanuric acid',
      hardness: 'calcium hardness',
    },
    notes: {
      afterSunset: 'Apply after sunset.',
      dissolveFirst: 'Dissolve it first or put it in the skimmer with the filter running.',
      drainInStages: 'Replace the water in stages, testing between them.',
      neverDrainWhole: 'Never empty the whole pool.',
      onlyIfPhHigh: 'Only if pH is still above 7.6 at the retest.',
    },
    warningsTitle: 'Safety',
    shortWarnings: {
      'SAFE-2': 'Chlorine and acid must never meet.',
      'SAFE-3': 'Never mix two kinds of chlorine.',
    },
    warnings: {
      'SAFE-1':
        'Never mix pool products, not even in a bucket, scoop or feeder: risk of fire, explosion or toxic gas.',
      'SAFE-2':
        'Chlorine and acid (pH reducers) must never meet outside the pool water: chlorine gas is released at once.',
      'SAFE-3':
        'Never mix two kinds of chlorine (stabilised, calcium hypochlorite, liquid): they can react violently.',
      'SAFE-4':
        'Keep chlorine away from ammonia products, oil, grease, alcohol and other things that burn.',
      'SAFE-5': 'Add the product to water, never water to the product.',
      'SAFE-6':
        'One product at a time. If the label says to dissolve it, use plenty of pool water in a clean bucket used for that product only. Pour liquids slowly, close to the water.',
      'SAFE-7':
        'Wear gloves and goggles or a face shield. Do not breathe dust or fumes, do not smoke, and wash your hands afterwards.',
      'SAFE-8':
        'On skin or in eyes: rinse at once with plenty of water, for a long time. For eyes, get medical help.',
      'SAFE-9':
        'Keep in the original closed container, somewhere dry, shaded and ventilated, off the floor, away from children and animals. Keep chlorine and acids apart, liquids below solids.',
    },
  },
});
