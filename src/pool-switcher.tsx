// The drawer from the bottom of Home that lists the pools, to choose one, edit one or add another.
import { useLayoutEffect, useRef } from 'preact/hooks';
import { poolVolume } from './dosing/volume.ts';
import { useMessages } from './i18n.tsx';
import { useVolumeAmounts } from './pool-volume.tsx';
import { poolMessages } from './pool.messages.ts';
import { listPools, loadPoolList, type SavedPool } from './pool.storage.ts';

/** The id of the button in the header that opens the drawer, which gets the focus back. */
export const SWITCHER_OPENER = 'pool-switcher-opener';

/** The volume and shape of a pool, in one line. A pool saved in litres has no shape to name. */
export function PoolSummary({ pool }: { pool: NonNullable<SavedPool['pool']> }) {
  const text = useMessages(poolMessages);
  // A saved pool always has a volume.
  const { cubicMetres } = useVolumeAmounts(poolVolume(pool)!);
  return (
    <>
      {cubicMetres}
      {pool.shape !== 'litres' && ` · ${text.shapes[pool.shape]}`}
    </>
  );
}

interface Props {
  onChoose: (id: string) => void;
  onEdit: (id: string) => void;
  onAdd: () => void;
  onClose: () => void;
}

export function PoolSwitcher({ onChoose, onEdit, onAdd, onClose }: Props) {
  const text = useMessages(poolMessages);
  const ref = useRef<HTMLDialogElement>(null);
  const chosen = useRef<HTMLButtonElement>(null);
  const { current } = loadPoolList();

  useLayoutEffect(() => {
    ref.current!.showModal();
    chosen.current?.focus();
    // Removing an open dialog leaves the focus nowhere: hand it back once the page is usable.
    return () => queueMicrotask(() => document.getElementById(SWITCHER_OPENER)?.focus());
  }, []);

  return (
    <dialog
      class="drawer"
      ref={ref}
      aria-labelledby="drawer-title"
      // Escape and the phone's back close it through the history, as every other screen.
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // A browser may close it anyway, when asked twice.
      onClose={onClose}
      // The content fills the dialog, so a click on the dialog itself is on the backdrop.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div class="drawer-content">
        <div class="drawer-header">
          <h2 id="drawer-title">{text.pools}</h2>
          <button
            type="button"
            class="icon-button"
            aria-label={text.close}
            title={text.close}
            onClick={onClose}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <ul>
          {listPools().map(({ id, name = text.defaultName, pool }) => (
            <li key={id}>
              <button
                type="button"
                class="drawer-pool"
                ref={id === current ? chosen : undefined}
                aria-current={id === current ? 'true' : undefined}
                onClick={() => onChoose(id)}
              >
                <span>
                  <strong>{name}</strong>
                  {pool && (
                    <small>
                      <PoolSummary pool={pool} />
                    </small>
                  )}
                </span>
              </button>
              <button type="button" aria-label={text.editNamed(name)} onClick={() => onEdit(id)}>
                {text.edit}
              </button>
            </li>
          ))}
        </ul>
        <button type="button" class="primary drawer-add" onClick={onAdd}>
          {text.add}
        </button>
      </div>
    </dialog>
  );
}
