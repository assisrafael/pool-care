// An experiment (POOL-0048): a screen left zoomed returns to its normal size by itself. To remove
// it, delete this file, its test and the call in main.tsx.

const IDLE_MS = 5000;
// Long enough for the browser to apply the change before it is undone.
const HOLD_MS = 300;

/**
 * Resets the zoom once no finger has touched a zoomed screen for a while. Browsers give no call
 * to set the zoom, but Chrome goes back to the initial scale when that scale changes, so it is
 * changed by an invisible amount for a moment. Adding maximum-scale=1 alone did not reset the zoom
 * in Chromium. Returns a function that stops it.
 */
export function startZoomReset(): () => void {
  const viewport = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
  if (!viewport) return () => {};
  const usual = viewport.content;
  let idle: ReturnType<typeof setTimeout> | undefined;
  let hold: ReturnType<typeof setTimeout> | undefined;

  const restore = () => {
    clearTimeout(hold);
    // Written only when it differs, so a screen that is not zoomed is never touched.
    if (viewport.content !== usual) viewport.content = usual;
  };

  const reset = () => {
    // A little over 1, as the browser may report a screen at rest as not exactly 1.
    if ((window.visualViewport?.scale ?? 1) <= 1.01) return;
    viewport.content = usual.replace('initial-scale=1', 'initial-scale=1.0001');
    hold = setTimeout(restore, HOLD_MS);
  };

  const onTouch = (event: TouchEvent) => {
    clearTimeout(idle);
    // Undone before the new touch moves, so the change back cannot interrupt a pinch.
    restore();
    if (event.touches.length === 0) idle = setTimeout(reset, IDLE_MS);
  };

  const events = ['touchstart', 'touchend', 'touchcancel'] as const;
  // Passive, so that scrolling never waits for this.
  const options = { capture: true, passive: true };
  for (const name of events) document.addEventListener(name, onTouch, options);

  return () => {
    for (const name of events) document.removeEventListener(name, onTouch, options);
    clearTimeout(idle);
    restore();
  };
}
