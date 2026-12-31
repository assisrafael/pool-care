import { act, render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { App } from './app.tsx';
import { startInstall } from './install.ts';
import { addPool } from './pool.storage.ts';
import { startUpdates } from './update.ts';

const iPhone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) Version/26.0 Safari/604.1';
const iPad = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/26.0 Safari/605.1.15';

const banner = () => screen.queryByRole('region', { name: 'Instalar o app' });
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const installButton = () => screen.queryByRole('button', { name: 'Instalar' });
const share = 'Compartilhar, depois Adicionar à Tela de Início';
const dismiss = 'Dispensar o convite para instalar';

/** What a browser that can install does when the page qualifies. */
function offerInstall() {
  const prompt = vi.fn(async () => ({ outcome: 'dismissed' }));
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt });
  act(() => {
    window.dispatchEvent(event);
  });
  return { event, prompt };
}

function device(userAgent: string, touchPoints = 5) {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);
  vi.spyOn(navigator, 'maxTouchPoints', 'get').mockReturnValue(touchPoints);
}

beforeEach(() => {
  localStorage.setItem('pool-care:pool:v1', JSON.stringify({ shape: 'litres', litres: 30000 }));
  startInstall();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('a browser with no offer to install shows no banner', () => {
  render(<App />);
  expect(banner()).toBeNull();
});

test('the offer shows a banner, whose button opens the dialog of the browser', async () => {
  render(<App />);
  const { event, prompt } = offerInstall();
  // The browser's own invitation is held back.
  expect(event.defaultPrevented).toBe(true);
  expect(banner()).toBeTruthy();
  expect(screen.queryByText(share)).toBeNull();

  await userEvent.setup().click(button('Instalar'));
  expect(prompt).toHaveBeenCalledOnce();
  // The dialog cannot be opened again, so the banner waits for another offer.
  expect(banner()).toBeNull();
  expect(localStorage.getItem('pool-care:install-dismissed:v1')).toBeNull();
  offerInstall();
  expect(banner()).toBeTruthy();
});

test('an offer made before the app is drawn is kept', () => {
  offerInstall();
  render(<App />);
  expect(installButton()).toBeTruthy();
});

test('an offer made on another screen shows on returning home', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(button('Testar a água'));
  offerInstall();
  expect(banner()).toBeNull();
  await user.click(button('Fechar'));
  await screen.findByRole('region', { name: 'Instalar o app' });
});

test('with several pools Home has the banner, and the page of a pool does not', async () => {
  addPool('Spa', { shape: 'litres', litres: 5000 });
  const user = userEvent.setup();
  render(<App />);
  offerInstall();
  expect(banner()).toBeTruthy();
  await user.click(button(/^Spa/));
  expect(banner()).toBeNull();
});

test('the pool form that opens first has no banner', () => {
  localStorage.clear();
  render(<App />);
  offerInstall();
  expect(banner()).toBeNull();
});

test('installing takes the banner away', () => {
  render(<App />);
  offerInstall();
  act(() => {
    window.dispatchEvent(new Event('appinstalled'));
  });
  expect(banner()).toBeNull();
});

test('a dismissed banner stays away after reopening', async () => {
  const first = render(<App />);
  offerInstall();
  await userEvent.setup().click(button(dismiss));
  expect(banner()).toBeNull();
  first.unmount();

  startInstall();
  render(<App />);
  offerInstall();
  expect(banner()).toBeNull();
});

test('a dismissal holds while the app is open on a device that refuses to store it', async () => {
  const refuse = () => {
    throw new DOMException('denied', 'SecurityError');
  };
  vi.stubGlobal('localStorage', { getItem: refuse, setItem: refuse, clear: () => {} });
  device(iPhone);
  const user = userEvent.setup();
  render(<App />);
  // With nothing stored the pool form comes first.
  await user.type(screen.getByLabelText('Comprimento (m)'), '6');
  await user.type(screen.getByLabelText('Largura (m)'), '3');
  await user.type(screen.getByLabelText('Profundidade da água na parte rasa (m)'), '1');
  await user.type(screen.getByLabelText('Profundidade da água na parte funda (m)'), '2');
  await user.click(button('Salvar'));
  await user.click(button(dismiss));
  await user.click(button('Testar a água'));
  await user.click(button('Fechar'));
  await screen.findByRole('button', { name: /^Editar / });
  expect(banner()).toBeNull();
});

test.each([
  ['iPhone', iPhone],
  ['iPad', iPad],
])('%s is told to use the share menu, with no install button', (_, userAgent) => {
  device(userAgent);
  render(<App />);
  expect(banner()).toBeTruthy();
  expect(screen.getByText(share)).toBeTruthy();
  expect(installButton()).toBeNull();
});

test('a Mac, with no touch screen, shows no banner', () => {
  device(iPad, 0);
  render(<App />);
  expect(banner()).toBeNull();
});

test('the installed app has no banner on Android', () => {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query) =>
      ({
        matches: query === '(display-mode: standalone)',
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  );
  render(<App />);
  offerInstall();
  expect(banner()).toBeNull();
});

test('the installed app has no banner on iPhone', () => {
  device(iPhone);
  vi.stubGlobal('navigator', Object.assign(navigator, { standalone: true }));
  render(<App />);
  expect(banner()).toBeNull();
  delete (navigator as { standalone?: boolean }).standalone;
});

test('the banner is in English when that language is chosen', () => {
  localStorage.setItem('pool-care:language:v1', JSON.stringify('en'));
  device(iPhone);
  render(<App />);
  expect(screen.getByRole('region', { name: 'Install the app' })).toBeTruthy();
  expect(screen.getByText('Share, then Add to Home Screen')).toBeTruthy();
  expect(button('Dismiss the invitation to install')).toBeTruthy();
});

test('the new version notice takes the place of the banner', async () => {
  const container = Object.assign(new EventTarget(), {
    controller: {},
    register: async () => Object.assign(new EventTarget(), { active: {} }),
  });
  await act(async () => {
    startUpdates(container as unknown as ServiceWorkerContainer, '/pool-care/');
  });
  render(<App />);
  offerInstall();
  expect(banner()).toBeTruthy();
  act(() => {
    container.dispatchEvent(new Event('controllerchange'));
  });
  expect(screen.getByText('Nova versão disponível')).toBeTruthy();
  expect(banner()).toBeNull();
});
