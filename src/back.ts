// Ties the screens to the browser's history, so the phone's back button and gesture go one screen
// back. The address never changes: each entry only records how many screens are open over the first.

/** One function per open screen, the newest last, which takes that screen away. */
const hides: (() => void)[] = [];
// The browser goes through its history after the call returns. Until it has arrived, the screen
// shown is not the one that will stay, so nothing else is opened or closed.
let waiting = false;
/** What `goHomeThen` still has to do. */
let arrived: (() => void) | undefined;

function entry(steps: number) {
  return { steps };
}

function stepsOf(state: unknown): number {
  return (state as { steps?: number } | null)?.steps ?? 0;
}

function go(delta: number) {
  waiting = true;
  window.history.go(delta);
}

window.addEventListener('popstate', (event) => {
  waiting = false;
  const steps = stepsOf(event.state);
  // Forward again: what was on that screen is gone, so stay where we were.
  if (steps > hides.length) go(hides.length - steps);
  else {
    while (hides.length > steps) hides.pop()!();
    const then = arrived;
    arrived = undefined;
    then?.();
  }
});

/** Call when the app starts, which is always on its first screen. */
export function startHistory() {
  hides.length = 0;
  waiting = false;
  arrived = undefined;
  // Each screen starts where the page already is, not where an earlier visit left it.
  window.history.scrollRestoration = 'manual';
  // A reload keeps the entries of the screens that were open: leave them, or back would need an
  // extra press for each. Should the browser have dropped them, this entry is the first one.
  const steps = stepsOf(window.history.state);
  if (steps > 0) {
    window.history.replaceState(entry(0), '');
    window.history.go(-steps);
  }
}

/** Opens a screen with `show`; going back over it calls `hide`. */
export function openScreen(show: () => void, hide: () => void) {
  if (waiting) return;
  show();
  hides.push(hide);
  window.history.pushState(entry(hides.length), '');
}

/**
 * Swaps the screen on top for another with `show`: the number of screens stays the same, so back
 * leaves the new one as it would have left the old one.
 */
export function replaceScreen(show: () => void) {
  if (!waiting) show();
}

/** The same as the phone's back. Never leaves the app. */
export function goBack() {
  if (!waiting && hides.length > 0) go(-1);
}

/**
 * The same as going back `count` times at once, to leave a screen made of steps. False when nothing
 * could be left, as the browser is still on its way to another screen.
 */
export function goBackOver(count: number): boolean {
  if (waiting || count < 1 || count > hides.length) return false;
  go(-count);
  return true;
}

/** Back until only `depth` screens are left over the first one. */
export function goBackTo(depth: number) {
  if (!waiting && hides.length > depth) go(depth - hides.length);
}

/** Back to the first screen, leaving no entry behind. */
export function goHome() {
  if (!waiting && hides.length > 0) go(-hides.length);
}

/** Back to the first screen and, once there, `then`, which may open other screens. */
export function goHomeThen(then: () => void) {
  if (waiting || hides.length === 0) return;
  arrived = then;
  go(-hides.length);
}
