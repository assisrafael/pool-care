import { defineMessages } from './i18n.tsx';

export const backupMessages = defineMessages({
  'pt-BR': {
    title: 'Cópia de segurança',
    about: 'Um arquivo com os seus dados, guardado no aparelho. Nada é enviado.',
    save: 'Salvar uma cópia',
    restore: 'Restaurar uma cópia',
    saved: (name: string) => `Cópia salva nos downloads: ${name}`,
    question: 'Substituir os dados atuais pelos da cópia? Os atuais serão apagados.',
    replace: 'Substituir',
    cancel: 'Cancelar',
    invalid: 'Este arquivo está danificado ou não é uma cópia deste aplicativo. Nada foi alterado.',
    version:
      'Esta cópia é de uma versão que este aplicativo não conhece. Atualize o aplicativo e tente de novo. Nada foi alterado.',
    failed: 'Não foi possível guardar os dados neste aparelho. Nada foi alterado.',
  },
  en: {
    title: 'Backup',
    about: 'A file with your data, kept on the phone. Nothing is sent anywhere.',
    save: 'Save a copy',
    restore: 'Restore a copy',
    saved: (name: string) => `Copy saved to downloads: ${name}`,
    question: 'Replace the current data with the copy? The current data will be erased.',
    replace: 'Replace',
    cancel: 'Cancel',
    invalid: 'This file is damaged or is not a copy from this app. Nothing was changed.',
    version:
      'This copy is from a version this app does not know. Update the app and try again. Nothing was changed.',
    failed: 'The data could not be stored on this device. Nothing was changed.',
  },
});
