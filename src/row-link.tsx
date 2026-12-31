import { useId } from 'preact/hooks';

/** A row that opens a screen: its title names the button, and the line under it says when to use it. */
export function RowLink({
  title,
  line,
  onOpen,
}: {
  title: string;
  line: string;
  onOpen: () => void;
}) {
  const id = useId();
  return (
    <button
      type="button"
      class="card card-link row-link"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-line`}
      onClick={onOpen}
    >
      <strong id={`${id}-title`}>{title}</strong>
      <span id={`${id}-line`}>{line}</span>
    </button>
  );
}
