// The service worker: keeps a copy of the app on the device so it opens with no connection.
// The build writes VERSION and FILES above this code and saves it as sw.js (see vite.config.ts).
/* global VERSION, FILES */

// GitHub Pages shares one origin between repositories, so only caches with this prefix are ours.
const PREFIX = 'pool-care-';
const CACHE = PREFIX + VERSION;
const scope = self.registration.scope;
const urls = FILES.map((file) => new URL(file, scope).href);

// All files or none: if one fails, the previous version stays in use and this is tried again later.
async function install() {
  const cache = await caches.open(CACHE);
  // 'reload' skips the browser's own cache, which may still hold the previous version's files.
  await cache.addAll(urls.map((url) => new Request(url, { cache: 'reload' })));
  // Take over now instead of waiting for every window of the app to close.
  await self.skipWaiting();
}

async function removeOldVersions() {
  const names = await caches.keys();
  const old = names.filter((name) => name.startsWith(PREFIX) && name !== CACHE);
  await Promise.all(old.map((name) => caches.delete(name)));
}

async function fromCache(url, request) {
  const cache = await caches.open(CACHE);
  // ignoreVary: the server's Vary header must not stop a saved file from being found offline.
  return (await cache.match(url, { ignoreVary: true })) ?? fetch(request);
}

self.addEventListener('install', (event) => event.waitUntil(install()));
self.addEventListener('activate', (event) => event.waitUntil(removeOldVersions()));

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const { origin, pathname } = new URL(request.url);
  let url = origin + pathname;
  if (url === `${scope}index.html`) url = scope;
  // Anything that is not one of the app's own files goes to the network untouched.
  if (urls.includes(url)) event.respondWith(fromCache(url, request));
});
