import type { Language } from './i18n.tsx';

// A comma or a dot works as the decimal mark in both languages. The one exception is the thousands
// separator of the current language followed by exactly three digits: "30.000" typed in Portuguese
// (or "30,000" in English) is thirty thousand, not thirty, which matters when it is a pool volume.
const grouped: Record<Language, RegExp> = {
  'pt-BR': /^[1-9]\d{0,2}(\.\d{3})+(,\d*)?$/,
  en: /^[1-9]\d{0,2}(,\d{3})+(\.\d*)?$/,
};
const plain = /^(\d+([.,]\d*)?|[.,]\d+)$/;

/** Reads a typed amount (zero or more). Returns `undefined` when the text is not one. */
export function parseNumber(text: string, language: Language): number | undefined {
  let digits = text.trim();
  if (grouped[language].test(digits)) {
    digits = digits.replaceAll(language === 'pt-BR' ? '.' : ',', '');
  } else if (!plain.test(digits)) {
    return undefined;
  }
  const value = Number(digits.replace(',', '.'));
  return Number.isFinite(value) ? value : undefined;
}

export function formatNumber(value: number, language: Language, maximumFractionDigits = 2): string {
  return new Intl.NumberFormat(language, { maximumFractionDigits }).format(value);
}

// No thousands separator, so that the text reads back as the same number.
export function toInputText(value: number, language: Language): string {
  return value.toLocaleString(language, { useGrouping: false, maximumFractionDigits: 20 });
}

/** Rewrites a number typed in one language so it means the same in the other. */
export function translateNumber(text: string, from: Language, to: Language): string {
  const value = from === to ? undefined : parseNumber(text, from);
  return value === undefined ? text : toInputText(value, to);
}
