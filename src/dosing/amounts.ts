// Shared checks and rounding for the dosing rules in docs/DOSING.md.

export function isPositive(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

/** Drops the noise of binary fractions, so that an exact half stays a half: 1.005 * 100. */
function clean(value: number): number {
  return Number(value.toPrecision(12));
}

/** `R-7`: grams and millilitres to the nearest whole number, halves up. Round only once, at the end. */
export function roundAmount(amount: number): number {
  return Math.round(clean(amount));
}

/** `R-7`: tablets up to the next whole tablet. */
export function roundTablets(tablets: number): number {
  return Math.ceil(clean(tablets));
}
