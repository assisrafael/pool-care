import { useLanguage, useMessages } from './i18n.tsx';
import { formatNumber } from './numbers.ts';
import { poolMessages } from './pool.messages.ts';

/** A volume in m³ as the owner reads it: m³ with one decimal, and litres, each with its unit. */
export function useVolumeAmounts(volume: number) {
  const { language } = useLanguage();
  const text = useMessages(poolMessages);
  const cubicMetres = volume.toLocaleString(language, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const litres = formatNumber(volume * 1000, language, 0);
  return { cubicMetres: `${cubicMetres} m³`, litres: `${litres} ${text.litresUnit}` };
}

/** Both amounts on one line. */
export function VolumeText({ volume }: { volume: number }) {
  const { cubicMetres, litres } = useVolumeAmounts(volume);
  return (
    <>
      {cubicMetres} ({litres})
    </>
  );
}
