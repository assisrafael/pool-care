// Registers the service worker and tells the screens when it has brought a newer version of the
// app. The open page keeps running the old one until it is reloaded, which only the owner does.
import { useLayoutEffect, useState } from 'preact/hooks';

// Kept here and not in a screen: the version may arrive while the home screen is closed.
let ready = false;
const listeners = new Set<() => void>();

function announce() {
  ready = true;
  listeners.forEach((listener) => listener());
}

/** Call once, when the app starts. */
export function startUpdates(container: ServiceWorkerContainer, base: string) {
  ready = false;
  // A page that starts with a worker sees it replaced by the new one. This is listened for at
  // once, as the replacement may happen before the registration below is done.
  if (container.controller) container.addEventListener('controllerchange', announce);

  container.register(`${base}sw.js`, { scope: base }).then(
    (registration) => {
      // A page from the first visit has no worker to be replaced, so the new one is followed too.
      const follow = () => {
        const worker = registration.installing ?? registration.waiting;
        // With no worker in use yet, this is the first install and not a new version.
        if (!worker || !registration.active) return;
        worker.addEventListener('statechange', () => {
          if (worker.state === 'activated') announce();
        });
      };
      follow();
      registration.addEventListener('updatefound', follow);

      document.addEventListener('visibilitychange', () => {
        // With no connection this fails, and the next return to the app tries again.
        if (document.visibilityState === 'visible') registration.update().catch(() => {});
      });
    },
    (error: unknown) => {
      console.warn('The app will not work offline.', error);
    },
  );
}

/** Whether a newer version is on the device, waiting for a reload. */
export function useNewVersion(): boolean {
  const [value, setValue] = useState(ready);
  useLayoutEffect(() => {
    const listener = () => setValue(true);
    listeners.add(listener);
    // It may have arrived between the first render and now.
    if (ready) listener();
    return () => {
      listeners.delete(listener);
    };
  }, []);
  return value;
}
