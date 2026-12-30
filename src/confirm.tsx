// A question to answer before something is thrown away, over the screen that asks it.
import { useLayoutEffect, useRef } from 'preact/hooks';

interface Props {
  question: string;
  /** The button that goes ahead. */
  yes: string;
  no: string;
  onYes: () => void;
  onNo: () => void;
}

export function Confirm({ question, yes, no, onYes, onNo }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  // Modal: the screen behind cannot be used, and Escape or the phone's back closes it.
  useLayoutEffect(() => ref.current!.showModal(), []);

  return (
    <dialog class="confirm" ref={ref} aria-labelledby="confirm-question" onClose={onNo}>
      <p id="confirm-question">{question}</p>
      <div class="actions">
        {/* First, so it has the focus: a key pressed without reading changes nothing. */}
        <button type="button" onClick={onNo}>
          {no}
        </button>
        <button type="button" class="primary" onClick={onYes}>
          {yes}
        </button>
      </div>
    </dialog>
  );
}
