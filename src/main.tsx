import { render } from 'preact';
import { App } from './app.tsx';
import './app.css';
import { startZoomReset } from './zoom.ts';

render(<App />, document.getElementById('app')!);
startZoomReset();

// Only the built app works offline: in development a saved copy would hide changes.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const base = import.meta.env.BASE_URL;
  navigator.serviceWorker.register(`${base}sw.js`, { scope: base }).catch((error: unknown) => {
    console.warn('The app will not work offline.', error);
  });
}
