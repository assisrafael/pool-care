import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { startZoomReset } from './zoom.ts';

const usual = 'width=device-width, initial-scale=1';
const changed = 'width=device-width, initial-scale=1.0001';

let meta: HTMLMetaElement;
let stop: () => void;
let scale: number;

beforeEach(() => {
  vi.useFakeTimers();
  scale = 2;
  vi.stubGlobal('visualViewport', {
    get scale() {
      return scale;
    },
  });
  meta = document.createElement('meta');
  meta.name = 'viewport';
  meta.content = usual;
  document.head.append(meta);
  stop = startZoomReset();
});

afterEach(() => {
  stop();
  meta.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function touch(type: 'touchstart' | 'touchend' | 'touchcancel', fingers: number) {
  const event = new Event(type, { bubbles: true });
  Object.defineProperty(event, 'touches', { value: { length: fingers } });
  document.body.dispatchEvent(event);
}

test('resets 5 seconds after the last finger lifts, every time', () => {
  for (let time = 1; time <= 3; time++) {
    touch('touchstart', 2);
    touch('touchend', 0);
    vi.advanceTimersByTime(4999);
    expect(meta.content).toBe(usual);
    vi.advanceTimersByTime(1);
    expect(meta.content).toBe(changed);
    vi.advanceTimersByTime(300);
    expect(meta.content).toBe(usual);
  }
});

test('a new touch restarts the 5 seconds', () => {
  touch('touchend', 0);
  vi.advanceTimersByTime(4000);
  touch('touchstart', 1);
  vi.advanceTimersByTime(10_000);
  expect(meta.content).toBe(usual);
  touch('touchcancel', 0);
  vi.advanceTimersByTime(5000);
  expect(meta.content).toBe(changed);
});

test('waits while a finger is still down', () => {
  touch('touchstart', 2);
  touch('touchend', 1);
  vi.advanceTimersByTime(10_000);
  expect(meta.content).toBe(usual);
});

test('a touch during the reset puts the page back at once', () => {
  touch('touchend', 0);
  vi.advanceTimersByTime(5000);
  touch('touchstart', 2);
  expect(meta.content).toBe(usual);
});

test('leaves a screen that is not zoomed alone', () => {
  scale = 1;
  const set = vi.spyOn(meta, 'content', 'set');
  touch('touchstart', 1);
  touch('touchend', 0);
  vi.advanceTimersByTime(10_000);
  expect(set).not.toHaveBeenCalled();
});
