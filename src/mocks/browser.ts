import { setupWorker } from 'msw/browser';

import { handlers } from './handlers';

export const worker = setupWorker(...handlers);

let startPromise: Promise<ServiceWorkerRegistration | undefined> | null = null;

export function startMockWorker(): Promise<ServiceWorkerRegistration | undefined> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return Promise.resolve(undefined);
  }

  if (!startPromise) {
    const baseUrl = import.meta.env.BASE_URL ?? '/';
    const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;

    startPromise = worker.start({
      onUnhandledRequest: 'bypass',
      quiet: true,
      serviceWorker: {
        url: `${normalizedBase}mockServiceWorker.js`,
      },
    });
  }

  return startPromise;
}
