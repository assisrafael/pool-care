import { render } from 'preact';
import { App } from './app.tsx';
import './app.css';
import { startInstall } from './install.ts';
import { startUpdates } from './update.ts';
import { startZoomReset } from './zoom.ts';

// Before anything else, so that the browser's offer to install is not missed.
startInstall();
render(<App />, document.getElementById('app')!);
startZoomReset();

// Only the built app works offline: in development a saved copy would hide changes.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  startUpdates(navigator.serviceWorker, import.meta.env.BASE_URL);
}
