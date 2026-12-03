import { setupServer } from 'msw/node';

import { handlers } from './handlers';

export const server = setupServer(...handlers);

let isListening = false;

export function ensureMockServer(): void {
  if (isListening) {
    return;
  }
  server.listen({ onUnhandledRequest: 'bypass' });
  isListening = true;
}
