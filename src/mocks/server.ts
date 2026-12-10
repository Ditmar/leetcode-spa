import { setupServer } from 'msw/node';

import { handlers } from './handlers';

export const server = setupServer(...handlers);

const kImmutableHeadersGuard = Symbol('immutableHeadersGuard');

/**
 * Work around an @mswjs/interceptors bug where `recordRawFetchHeaders()` writes
 * `Symbol(kRawHeaders)` onto an immutable `Headers` instance (e.g. `Response.redirect()`)
 * before native `set`/`append`/`delete` throws `TypeError: immutable`. Any subsequent
 * `new Headers(response.headers)` then drops existing headers like `Location`.
 */
function guardImmutableHeadersFromMsw(): void {
  const proto = Headers.prototype as Headers & Record<symbol, unknown>;

  for (const methodName of ['set', 'append', 'delete'] as const) {
    const current = proto[methodName] as ((...args: unknown[]) => unknown) & {
      [kImmutableHeadersGuard]?: boolean;
    };
    if (typeof current !== 'function' || current[kImmutableHeadersGuard]) {
      continue;
    }

    const wrapped = new Proxy(current, {
      apply(target, thisArg: object, args: unknown[]) {
        if (!thisArg || typeof thisArg !== 'object') {
          return Reflect.apply(target, thisArg, args);
        }

        const existingSym = Object.getOwnPropertySymbols(thisArg).find(
          (sym) => sym.description === 'kRawHeaders'
        );
        const existingRaw = existingSym
          ? [...((thisArg as Record<symbol, unknown[]>)[existingSym] ?? [])]
          : undefined;

        try {
          return Reflect.apply(target, thisArg, args);
        } catch (error) {
          const sym =
            existingSym ??
            Object.getOwnPropertySymbols(thisArg).find(
              (candidate) => candidate.description === 'kRawHeaders'
            );
          if (sym) {
            if (existingRaw === undefined) {
              Reflect.deleteProperty(thisArg, sym);
            } else {
              Object.defineProperty(thisArg, sym, {
                value: existingRaw,
                enumerable: false,
                configurable: true,
              });
            }
          }
          throw error;
        }
      },
    }) as typeof current;

    wrapped[kImmutableHeadersGuard] = true;
    proto[methodName] = wrapped;
  }
}

const originalListen = server.listen.bind(server);
server.listen = ((...args: Parameters<typeof originalListen>) => {
  const result = originalListen(...args);
  guardImmutableHeadersFromMsw();
  return result;
}) as typeof server.listen;

let isListening = false;

export function ensureMockServer(): void {
  if (isListening) {
    return;
  }
  server.listen({ onUnhandledRequest: 'bypass' });
  isListening = true;
}
