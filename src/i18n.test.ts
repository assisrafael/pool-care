import { expect, test } from 'vitest';
import { defineMessages } from './i18n.tsx';

// These are checked by `pnpm typecheck`: an unused `@ts-expect-error` fails it.
test('a text missing in either language fails the type check', () => {
  const missingInEnglish = defineMessages({
    'pt-BR': { a: 'a', b: 'b' },
    // @ts-expect-error `b` is missing
    en: { a: 'a' },
  });
  const missingInPortuguese = defineMessages({
    'pt-BR': { a: 'a' },
    // @ts-expect-error `b` is missing in Portuguese
    en: { a: 'a', b: 'b' },
  });
  expect([missingInEnglish, missingInPortuguese]).toHaveLength(2);
});
