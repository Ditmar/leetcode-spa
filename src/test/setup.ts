import '@testing-library/jest-dom';
import { afterAll, afterEach, beforeAll } from 'vitest';

import { resetMockAuthState } from '../mocks';
import { server } from '../mocks/server';

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'bypass' });
});

afterEach(() => {
  server.resetHandlers();
  resetMockAuthState();
});

afterAll(() => {
  server.close();
});

// Configuración global para los tests
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

/**
 * Node 25+ ships its own `localStorage` / `sessionStorage` globals. Without the
 * `--localstorage-file` flag they are `undefined` (Node 26) and they hide the jsdom
 * ones, so `localStorage.clear()` throws in tests. CI installs the newest Node
 * (`node-version: '>=20.3.0'`), so provide an in-memory Storage when the global one
 * is not usable.
 */
function createMemoryStorage(): Storage {
  let store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => {
      store = new Map();
    },
    getItem: (key: string) => (store.has(key) ? (store.get(key) as string) : null),
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
  };
}

for (const name of ['localStorage', 'sessionStorage'] as const) {
  let usable = false;
  try {
    usable =
      typeof (globalThis as Record<string, unknown> & typeof globalThis)[name]?.getItem ===
      'function';
  } catch {
    usable = false;
  }
  if (!usable) {
    const storage = createMemoryStorage();
    Object.defineProperty(globalThis, name, { value: storage, configurable: true, writable: true });
    if (typeof window !== 'undefined' && window !== globalThis) {
      Object.defineProperty(window, name, { value: storage, configurable: true, writable: true });
    }
  }
}

// Server-side tests (`// @vitest-environment node`, e.g. src/server/bff) have no `window`.
if (typeof window !== 'undefined') {
  // Mock para window.matchMedia
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => {},
    }),
  });

  // Mock para getComputedStyle
  Object.defineProperty(window, 'getComputedStyle', {
    value: () => ({
      getPropertyValue: () => '',
    }),
  });
}
