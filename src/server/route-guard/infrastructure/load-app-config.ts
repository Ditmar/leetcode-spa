import { getConfig } from '../../../utils/config';

import type { AppConfig } from '../../../utils/config.types';

/**
 * Public app config for `Astro.locals.config` (nav items, cache TTL, base path).
 * It has no secrets, so it is safe to pass to client islands.
 * Never throws: a bad config logs an error and pages still render.
 */
export function loadAppConfig(): AppConfig | null {
  try {
    return getConfig();
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('[middleware] invalid app config', error);
    return null;
  }
}
