import { createContext, type ComponentChildren } from 'preact';
import { useContext, useLayoutEffect, useState } from 'preact/hooks';
import { frameMessages } from './frame.messages.ts';
import { useMessages } from './i18n.tsx';

/** The lower edge of the header: the accent wave behind, the white one in front. */
function Wave() {
  return (
    <svg
      class="wave"
      viewBox="0 0 360 32"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path class="wave-back" d="M0 12C60 0 120 0 180 12S300 24 360 12V32H0Z" />
      <path class="wave-front" d="M0 21C60 9 120 9 180 21S300 33 360 21V32H0Z" />
    </svg>
  );
}

/**
 * What a screen puts in the header. Without a title the header shows the app name, which is only
 * read out, not seen, on a screen that can be closed. A title is always seen.
 */
interface Header {
  title?: string | undefined;
  onBack?: (() => void) | undefined;
  onSettings?: (() => void) | undefined;
  onClose?: (() => void) | undefined;
}

const HeaderContext = createContext<(header: Header) => void>(() => {});

/**
 * Sets the header for as long as the calling screen is open. The functions must keep their
 * identity between renders, or the header is set again on every one.
 */
export function useHeader({ title, onBack, onSettings, onClose }: Header) {
  const setHeader = useContext(HeaderContext);
  useLayoutEffect(() => {
    setHeader({ title, onBack, onSettings, onClose });
  }, [setHeader, title, onBack, onSettings, onClose]);
  useLayoutEffect(() => () => setHeader({}), [setHeader]);
}

/** A header button that shows only an icon; `label` is what a screen reader says. */
function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ComponentChildren;
}) {
  return (
    <button type="button" class="icon-button" aria-label={label} title={label} onClick={onClick}>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        {children}
      </svg>
    </button>
  );
}

/** Where a screen made of steps stands; `current` and `skipped` count from 0. */
interface Progress {
  current: number;
  total: number;
  skipped: number | undefined;
}

const ProgressContext = createContext<(progress: Progress | undefined) => void>(() => {});

/**
 * Shows the progress bar in the header for as long as the calling screen is open. Without a
 * `current` step there is no bar.
 */
export function useProgress(current: number | undefined, total: number, skipped?: number) {
  const setProgress = useContext(ProgressContext);
  useLayoutEffect(() => {
    setProgress(current === undefined ? undefined : { current, total, skipped });
  }, [setProgress, current, total, skipped]);
  useLayoutEffect(() => () => setProgress(undefined), [setProgress]);
}

/** One segment per step: filled once reached, dashed when the step was skipped. */
function ProgressBar({ current, total, skipped }: Progress) {
  const text = useMessages(frameMessages);
  return (
    <div
      class="progress"
      role="progressbar"
      aria-label={text.progress}
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={current + 1}
      aria-valuetext={text.step(current + 1, total)}
    >
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          class={index === skipped ? 'skipped' : index <= current ? 'done' : undefined}
        />
      ))}
    </div>
  );
}

/** The page around every screen: the header and the place for the screen. */
export function Frame({ children }: { children: ComponentChildren }) {
  const text = useMessages(frameMessages);
  const [{ title, onBack, onSettings, onClose }, setHeader] = useState<Header>({});
  const [progress, setProgress] = useState<Progress>();

  return (
    <div class="frame">
      <header>
        <div class="header-content">
          {onBack && (
            <IconButton label={text.back} onClick={onBack}>
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </IconButton>
          )}
          <h1 class={onClose && !title ? 'visually-hidden' : undefined}>{title ?? 'Pool Care'}</h1>
          {onSettings && (
            <IconButton label={text.settings} onClick={onSettings}>
              <circle cx="12" cy="12" r="3" />
              <circle cx="12" cy="12" r="7" />
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1" />
            </IconButton>
          )}
          {progress && <ProgressBar {...progress} />}
          {onClose && (
            <IconButton label={text.close} onClick={onClose}>
              <path d="M6 6l12 12M18 6 6 18" />
            </IconButton>
          )}
        </div>
        <Wave />
      </header>
      <main>
        <HeaderContext.Provider value={setHeader}>
          <ProgressContext.Provider value={setProgress}>{children}</ProgressContext.Provider>
        </HeaderContext.Provider>
      </main>
    </div>
  );
}
