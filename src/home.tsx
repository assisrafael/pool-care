import { poolVolume, type Pool } from './dosing/volume.ts';
import { useHeader } from './frame.tsx';
import { homeMessages } from './home.messages.ts';
import { useMessages } from './i18n.tsx';
import { useVolumeAmounts } from './pool-volume.tsx';
import { poolMessages } from './pool.messages.ts';

interface Props {
  pool: Pool;
  onEditPool: () => void;
  onSettings: () => void;
}

export function Home({ pool, onEditPool, onSettings }: Props) {
  useHeader({ onSettings });
  const text = useMessages(homeMessages);
  const poolText = useMessages(poolMessages);
  // A saved pool always has a volume.
  const { cubicMetres, litres } = useVolumeAmounts(poolVolume(pool)!);
  return (
    <section class="pool-summary">
      <h2>{text.title}</h2>
      <p class="pool-volume">{cubicMetres}</p>
      <p class="pool-details">
        {litres}
        {/* A pool saved in litres has no shape to name. */}
        {pool.shape !== 'litres' && ` · ${poolText.shapes[pool.shape]}`}
      </p>
      <button type="button" onClick={onEditPool}>
        {text.edit}
      </button>
    </section>
  );
}
