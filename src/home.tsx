import { poolVolume, type Pool } from './dosing/volume.ts';
import { homeMessages } from './home.messages.ts';
import { useMessages } from './i18n.tsx';
import { VolumeText } from './pool-volume.tsx';
import { poolMessages } from './pool.messages.ts';

export function Home({ pool, onEditPool }: { pool: Pool; onEditPool: () => void }) {
  const text = useMessages(homeMessages);
  const poolText = useMessages(poolMessages);
  // A saved pool always has a volume.
  const volume = poolVolume(pool)!;
  return (
    <>
      <p>{text.intro}</p>
      <section class="pool-summary">
        <h2>{poolText.title}</h2>
        {pool.shape !== 'litres' && <p>{poolText.shapes[pool.shape]}</p>}
        <p class="volume">
          {poolText.volume}: <VolumeText volume={volume} />
        </p>
        <div class="actions">
          <button type="button" onClick={onEditPool}>
            {poolText.edit}
          </button>
        </div>
      </section>
    </>
  );
}
