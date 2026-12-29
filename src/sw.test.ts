import { beforeEach, expect, test, vi } from 'vitest';
import source from './sw.js?raw';

const scope = 'https://someone.github.io/pool-care/';
const files = ['./', 'assets/index-abc.js', 'manifest.webmanifest'];

type Listener = (event: unknown) => void;

// The test browser's Request forgets the `cache` option, so the worker gets one that keeps it.
class FakeRequest {
  url: string;
  cache: string | undefined;
  constructor(url: string, init?: { cache?: string }) {
    this.url = url;
    this.cache = init?.cache;
  }
}

let stores: Map<string, Map<string, string>>;
let online: boolean;
let published: string;

const network = vi.fn(async (request: { url: string }) => {
  if (!online) throw new TypeError('offline');
  return `${published} ${request.url}`;
});

const caches = {
  async open(name: string) {
    const store = stores.get(name) ?? new Map<string, string>();
    stores.set(name, store);
    return {
      async addAll(requests: FakeRequest[]) {
        const bodies = await Promise.all(requests.map((request) => network(request)));
        requests.forEach((request, index) => store.set(request.url, bodies[index]!));
      },
      match: async (url: string) => store.get(url),
    };
  },
  keys: async () => [...stores.keys()],
  delete: async (name: string) => stores.delete(name),
};

/** Runs the worker the way a browser would, with what the build adds to it. */
function startWorker(version: string) {
  const listeners: Record<string, Listener> = {};
  const self = {
    registration: { scope },
    skipWaiting: vi.fn(async () => {}),
    addEventListener: (type: string, listener: Listener) => (listeners[type] = listener),
  };
  new Function('VERSION', 'FILES', 'self', 'caches', 'fetch', 'Request', source)(
    version,
    files,
    self,
    caches,
    network,
    FakeRequest,
  );

  const lifecycle = async (type: string) => {
    let done: Promise<unknown> = Promise.resolve();
    listeners[type]!({ waitUntil: (promise: Promise<unknown>) => (done = promise) });
    await done;
  };
  return {
    self,
    install: () => lifecycle('install'),
    activate: () => lifecycle('activate'),
    /** The worker's answer, or undefined when it leaves the request to the browser. */
    get(url: string, method = 'GET') {
      let answer: Promise<unknown> | undefined;
      listeners['fetch']!({
        request: { url, method },
        respondWith: (response: Promise<unknown>) => (answer = response),
      });
      return answer;
    },
  };
}

beforeEach(() => {
  stores = new Map();
  online = true;
  published = 'one';
  network.mockClear();
});

test('after installing, every file of the app is served with no connection', async () => {
  const worker = startWorker('1');
  await worker.install();
  await worker.activate();
  online = false;

  expect(await worker.get(scope)).toBe(`one ${scope}`);
  expect(await worker.get(`${scope}index.html`)).toBe(`one ${scope}`);
  expect(await worker.get(`${scope}?from=home`)).toBe(`one ${scope}`);
  for (const file of files.slice(1)) {
    expect(await worker.get(scope + file)).toBe(`one ${scope}${file}`);
  }
});

test('files are downloaded past the browser cache', async () => {
  await startWorker('1').install();
  const requests = network.mock.calls.map(([request]) => request as FakeRequest);
  expect(requests.map((request) => request.cache)).toEqual(files.map(() => 'reload'));
});

test('other addresses are left alone', async () => {
  const worker = startWorker('1');
  await worker.install();

  expect(worker.get('https://someone.github.io/other-app/')).toBeUndefined();
  expect(worker.get('https://example.com/pool-care/')).toBeUndefined();
  expect(worker.get(`${scope}missing.png`)).toBeUndefined();
  expect(worker.get(scope, 'POST')).toBeUndefined();
});

test('a new version takes over at once and removes only its own old copy', async () => {
  stores.set('another-app-1', new Map());
  const first = startWorker('1');
  await first.install();
  await first.activate();

  published = 'two';
  const second = startWorker('2');
  await second.install();
  await second.activate();
  online = false;

  expect(second.self.skipWaiting).toHaveBeenCalled();
  expect(await second.get(scope)).toBe(`two ${scope}`);
  expect([...stores.keys()]).toEqual(['another-app-1', 'pool-care-2']);
});

test('a download that fails leaves the previous version working', async () => {
  const first = startWorker('1');
  await first.install();

  online = false;
  const second = startWorker('2');
  await expect(second.install()).rejects.toThrow('offline');

  expect(second.self.skipWaiting).not.toHaveBeenCalled();
  expect(await first.get(scope)).toBe(`one ${scope}`);
});
