// Offers to install the app: with the browser's own dialog where it has one, and on iPhone and
// iPad, which have none, by saying how.
import { useLayoutEffect, useState } from 'preact/hooks';
import { load, save } from './storage.ts';

/** The browser's offer to install, which not every browser makes. Its dialog opens only once. */
interface InstallOffer extends Event {
  prompt: () => Promise<unknown>;
}

// Kept here and not in a screen: the offer may arrive before the app is drawn or while the home
// screen is closed.
let offer: InstallOffer | undefined;
// Dismissed or installed. Held here too, for a device that refuses to store the dismissal.
let done = false;
const listeners = new Set<() => void>();

function announce() {
  listeners.forEach((listener) => listener());
}

function keepOffer(event: Event) {
  // Stops the browser's own invitation: the banner on home is the one that asks.
  event.preventDefault();
  offer = event as InstallOffer;
  done = false;
  announce();
}

function installed() {
  offer = undefined;
  done = true;
  announce();
}

/** Call once, when the app starts. */
export function startInstall() {
  offer = undefined;
  done = false;
  window.addEventListener('beforeinstallprompt', keepOffer);
  window.addEventListener('appinstalled', installed);
}

function isInstalledApp(): boolean {
  // Safari on iPhone and iPad says it with a property of its own.
  const { standalone } = navigator as Navigator & { standalone?: boolean };
  return standalone === true || window.matchMedia('(display-mode: standalone)').matches;
}

function isAppleMobile(): boolean {
  const agent = navigator.userAgent;
  // An iPad says it is a Mac, but a Mac has no touch screen.
  return (
    /iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1)
  );
}

const isTrue = (value: unknown): value is true => value === true;

/** How to install: from a button, or by the share menu. Nothing when there is no offer to make. */
export type InstallWay = 'button' | 'share' | undefined;

function installWay(): InstallWay {
  if (done || load('install-dismissed', 1, isTrue) || isInstalledApp()) return undefined;
  if (offer) return 'button';
  return isAppleMobile() ? 'share' : undefined;
}

export function useInstall(): InstallWay {
  const [way, setWay] = useState(installWay);
  useLayoutEffect(() => {
    const listener = () => setWay(installWay());
    listeners.add(listener);
    // The offer may have arrived between the first render and now.
    listener();
    return () => {
      listeners.delete(listener);
    };
  }, []);
  return way;
}

/** Opens the browser's install dialog. */
export function install() {
  const current = offer;
  // The offer is used up. Closed without installing, the browser may make another one.
  offer = undefined;
  announce();
  current?.prompt().catch((error: unknown) => {
    console.warn('The install dialog did not open.', error);
  });
}

export function dismissInstall() {
  done = true;
  save('install-dismissed', 1, true);
  announce();
}
