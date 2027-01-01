import type { ButtonHTMLAttributes, ComponentChildren } from 'preact';
import { useId } from 'preact/hooks';

const rowIcons = {
  routine: <path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z" />,
  guide: <path d="M5 19c0-9 6-14 15-14 0 9-5 15-13 14M4 21l8-9" />,
  history: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  products: <path d="M9 3h6M10 3v4l-3 4v10h10V11l-3-4V3M7 15h10" />,
  pool: <path d="M3 9c3-2 6 2 9 0s6-2 9 0M3 14c3-2 6 2 9 0s6-2 9 0M3 19c3-2 6 2 9 0s6-2 9 0" />,
  safety: <path d="M12 3 2 20h20zM12 10v4M12 17v.5" />,
  brand: <path d="M3 3h8l10 10-8 8L3 11zM7.5 7.5v.01" />,
  add: <path d="M12 5v14M5 12h14" />,
};

export type RowIcon = keyof typeof rowIcons;

function Icon({ class: name, children }: { class: string; children: ComponentChildren }) {
  return (
    <svg class={name} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

/**
 * A row that opens something, the whole of it a button: an icon, what it opens and an arrow.
 * Its class tells the rows of one screen from another's.
 */
export function ActionRow({
  icon,
  class: name,
  children,
  ...button
}: Omit<ButtonHTMLAttributes, 'class' | 'icon'> & { icon: RowIcon; class?: string }) {
  return (
    <button {...button} type="button" class={name ? `action-row ${name}` : 'action-row'}>
      <Icon class="row-icon">{rowIcons[icon]}</Icon>
      <span class="row-text">{children}</span>
      <Icon class="row-arrow">
        <path d="m9 5 7 7-7 7" />
      </Icon>
    </button>
  );
}

/** A row that opens a screen: its title names the button, and the line under it says when to use it. */
export function RowLink({
  icon,
  title,
  line,
  onOpen,
}: {
  icon: RowIcon;
  title: string;
  line: string;
  onOpen: () => void;
}) {
  const id = useId();
  return (
    <ActionRow
      icon={icon}
      class="row-link"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-line`}
      onClick={onOpen}
    >
      <strong id={`${id}-title`}>{title}</strong>
      <span class="row-line" id={`${id}-line`}>
        {line}
      </span>
    </ActionRow>
  );
}
