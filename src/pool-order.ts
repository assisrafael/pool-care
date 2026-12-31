/** Compares pool names as the language orders them, with "Pool 2" before "Pool 10". */
export const nameOrder = (language: string) =>
  new Intl.Collator(language, { numeric: true }).compare;
