import { createContext, type ComponentChildren } from 'preact';
import { useContext, useLayoutEffect, useState } from 'preact/hooks';
import { frameMessages } from './frame.messages.ts';
import { useMessages } from './i18n.tsx';
import { poolMessages } from './pool.messages.ts';
import { loadPoolList } from './pool.storage.ts';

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
  /** Set when the title is a pool's name, which is cut to one line on screen. */
  cutTitle?: boolean | undefined;
  /** The button that edits the pool a page is about; `editLabel` is what a screen reader says. */
  onEdit?: (() => void) | undefined;
  editLabel?: string | undefined;
  /** Shows "Add pool" above the tabs. */
  onAddPool?: (() => void) | undefined;
  /** Set by a screen whose content is for the chosen pool, to name it when there are several. */
  forPool?: boolean | undefined;
}

const HeaderContext = createContext<(header: Header) => void>(() => {});

/**
 * Sets the header for as long as the calling screen is open. The functions must keep their
 * identity between renders, or the header is set again on every one.
 */
export function useHeader(header: Header) {
  const { title, onBack, onSettings, onClose, forPool } = header;
  const { cutTitle, onEdit, editLabel, onAddPool } = header;
  const setHeader = useContext(HeaderContext);
  useLayoutEffect(() => {
    setHeader({
      title,
      onBack,
      onSettings,
      onClose,
      forPool,
      cutTitle,
      onEdit,
      editLabel,
      onAddPool,
    });
  }, [
    setHeader,
    title,
    onBack,
    onSettings,
    onClose,
    forPool,
    cutTitle,
    onEdit,
    editLabel,
    onAddPool,
  ]);
  useLayoutEffect(() => () => setHeader({}), [setHeader]);
}

/**
 * The chosen pool's name, on a line of its own under the header's buttons. Nothing with only one
 * pool. A long name is cut on screen only, so a screen reader still says all of it.
 */
function PoolName() {
  const text = useMessages(frameMessages);
  const { defaultName } = useMessages(poolMessages);
  const { current, pools } = loadPoolList();
  if (pools.length < 2) return null;
  const name = pools.find(({ id }) => id === current)?.name ?? defaultName;
  return (
    <p class="header-pool">
      <span class="visually-hidden">{text.pool} </span>
      {name}
    </p>
  );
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

const tabIcons = {
  home: <path d="M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6" />,
  history: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  products: <path d="M9 3h6M10 3v4l-3 4v10h10V11l-3-4V3M7 15h10" />,
};

/** The screens of the bar at the bottom, in its order. */
export type Tab = keyof typeof tabIcons;

interface Tabs {
  current: Tab;
  onSelect: (tab: Tab) => void;
}

const TabsContext = createContext<(tabs: Tabs | undefined) => void>(() => {});

/**
 * Shows the bar at the bottom while there is a `current` tab. `onSelect` must keep its identity
 * between renders, or the bar is set again on every one.
 */
export function useTabs(current: Tab | undefined, onSelect: (tab: Tab) => void) {
  const setTabs = useContext(TabsContext);
  useLayoutEffect(() => {
    setTabs(current && { current, onSelect });
  }, [setTabs, current, onSelect]);
}

function TabBar({ current, onSelect }: Tabs) {
  const text = useMessages(frameMessages);
  return (
    <nav class="tabs" aria-label={text.sections}>
      {(Object.keys(tabIcons) as Tab[]).map((tab) => (
        <button
          key={tab}
          type="button"
          aria-current={tab === current ? 'page' : undefined}
          onClick={() => onSelect(tab)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            {tabIcons[tab]}
          </svg>
          {text.tabs[tab]}
        </button>
      ))}
    </nav>
  );
}

/** The page around every screen: the header, the place for the screen and the tabs. */
export function Frame({ children }: { children: ComponentChildren }) {
  const text = useMessages(frameMessages);
  const [header, setHeader] = useState<Header>({});
  const { title, onBack, onSettings, onClose, forPool } = header;
  const { cutTitle, onEdit, editLabel, onAddPool } = header;
  const { add } = useMessages(poolMessages);
  const [progress, setProgress] = useState<Progress>();
  const [tabs, setTabs] = useState<Tabs>();

  return (
    <div class="frame">
      <header>
        <div class="header-content">
          {onBack && (
            <IconButton label={text.back} onClick={onBack}>
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </IconButton>
          )}
          <h1 class={onClose && !title ? 'visually-hidden' : cutTitle ? 'cut' : undefined}>
            {title ?? 'Pool Care'}
          </h1>
          {forPool && <PoolName />}
          {onEdit && (
            <IconButton label={editLabel!} onClick={onEdit}>
              <path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />
            </IconButton>
          )}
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
          <ProgressContext.Provider value={setProgress}>
            <TabsContext.Provider value={setTabs}>{children}</TabsContext.Provider>
          </ProgressContext.Provider>
        </HeaderContext.Provider>
      </main>
      {tabs && (
        <div class="bottom">
          {onAddPool && (
            <button type="button" class="add-pool" onClick={onAddPool}>
              {add}
            </button>
          )}
          <TabBar {...tabs} />
        </div>
      )}
    </div>
  );
}
