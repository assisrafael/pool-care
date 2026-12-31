import { act, render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { App } from './app.tsx';
import { addPool } from './pool.storage.ts';
import { startUpdates } from './update.ts';

class FakeWorker extends EventTarget {
  state = 'installing';
  become(state: string) {
    this.state = state;
    this.dispatchEvent(new Event('statechange'));
  }
}

class FakeRegistration extends EventTarget {
  installing: FakeWorker | null = null;
  waiting: FakeWorker | null = null;
  active: FakeWorker | null = null;
  update = vi.fn(async () => {});
}

class FakeContainer extends EventTarget {
  controller: FakeWorker | null = null;
  registration = new FakeRegistration();
  register = vi.fn(async () => this.registration);
}

/** A page opened after an earlier visit, which the saved copy's worker serves. */
function installed() {
  const container = new FakeContainer();
  const worker = new FakeWorker();
  worker.state = 'activated';
  container.controller = worker;
  container.registration.active = worker;
  return container;
}

async function start(container: FakeContainer) {
  await act(async () => {
    startUpdates(container as unknown as ServiceWorkerContainer, '/pool-care/');
  });
}

/** What the browser does on finding a newer version, up to the given state. */
function publish({ registration }: FakeContainer, state = 'activated') {
  const worker = new FakeWorker();
  act(() => {
    registration.installing = worker;
    registration.dispatchEvent(new Event('updatefound'));
    worker.become(state);
  });
  return worker;
}

function bringToFront(visibility: DocumentVisibilityState = 'visible') {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(visibility);
  document.dispatchEvent(new Event('visibilitychange'));
}

const notice = () => screen.queryByText('Nova versão disponível');
const button = (name: string) => screen.getByRole('button', { name });

let reload: ReturnType<typeof vi.fn>;

beforeEach(() => {
  localStorage.setItem('pool-care:pool:v1', JSON.stringify({ shape: 'litres', litres: 30000 }));
  reload = vi.spyOn(window.location, 'reload').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

test('a new version shows a notice, and the page reloads only from its button', async () => {
  const container = installed();
  await start(container);
  render(<App />);
  expect(container.register).toHaveBeenCalledWith('/pool-care/sw.js', { scope: '/pool-care/' });
  expect(notice()).toBeNull();

  publish(container);
  expect(notice()).toBeTruthy();
  expect(reload).not.toHaveBeenCalled();

  expect(button('Recarregar').textContent).toBe('');
  const user = userEvent.setup();
  await user.click(button('Recarregar'));
  expect(reload).toHaveBeenCalledOnce();
  button('Recarregar').focus();
  await user.keyboard('{Enter}');
  expect(reload).toHaveBeenCalledTimes(2);
});

test('with several pools Home shows the notice, with its reload button', async () => {
  addPool('Spa', { shape: 'litres', litres: 5000 });
  const container = installed();
  await start(container);
  render(<App />);
  publish(container);
  expect(notice()).toBeTruthy();
  await userEvent.setup().click(button('Recarregar'));
  expect(reload).toHaveBeenCalledOnce();
});

test('the notice is in English when that language is chosen', async () => {
  localStorage.setItem('pool-care:language:v1', JSON.stringify('en'));
  const container = installed();
  await start(container);
  render(<App />);
  publish(container);
  expect(screen.getByText('New version available')).toBeTruthy();
  // The button shows only an icon: its name is for screen readers.
  expect(button('Reload').textContent).toBe('');
});

test('a version that arrives on another screen is announced on returning home', async () => {
  const user = userEvent.setup();
  const container = installed();
  await start(container);
  render(<App />);
  for (const [open, leave] of [
    ['Testar a água', 'Fechar'],
    ['Água verde?', 'Voltar'],
  ] as const) {
    await user.click(button(open));
    publish(container);
    expect(notice()).toBeNull();
    await user.click(button(leave));
    await screen.findByText('Nova versão disponível');
  }
});

test('the first install shows no notice', async () => {
  const container = new FakeContainer();
  await start(container);
  render(<App />);
  const worker = publish(container, 'installed');
  act(() => {
    container.registration.installing = null;
    container.registration.active = worker;
    worker.become('activated');
  });
  expect(notice()).toBeNull();
});

test('a new version is noticed on a page from the first visit', async () => {
  const container = installed();
  container.controller = null;
  await start(container);
  render(<App />);
  publish(container);
  expect(notice()).toBeTruthy();
});

test('a version already downloading when the app starts is noticed', async () => {
  const container = installed();
  const worker = new FakeWorker();
  container.registration.installing = worker;
  await start(container);
  render(<App />);
  act(() => worker.become('activated'));
  expect(notice()).toBeTruthy();
});

test('a version that took over before the registration was done is noticed', async () => {
  const container = installed();
  await start(container);
  act(() => {
    container.dispatchEvent(new Event('controllerchange'));
  });
  render(<App />);
  expect(notice()).toBeTruthy();
});

test('a download that fails shows no notice', async () => {
  const container = installed();
  await start(container);
  render(<App />);
  publish(container, 'redundant');
  expect(notice()).toBeNull();
});

test('coming back to the front looks for a new version, and failing offline is silent', async () => {
  const warn = vi.spyOn(console, 'warn');
  const container = installed();
  await start(container);
  const { update } = container.registration;
  update.mockRejectedValue(new TypeError('offline'));

  bringToFront('hidden');
  expect(update).not.toHaveBeenCalled();
  bringToFront();
  expect(update).toHaveBeenCalled();
  await act(async () => {});
  expect(warn).not.toHaveBeenCalled();
  expect(reload).not.toHaveBeenCalled();
});
