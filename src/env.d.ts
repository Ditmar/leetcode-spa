/// <reference types="astro/client" />

declare namespace App {
  /** Filled by `src/middleware.ts` (SPA-007) on every page request. */
  interface Locals {
    /** Public app config (no secrets). `null` if the config is invalid. */
    config?: import('./utils/config.types').AppConfig | null;
    /** Logged-in user from the HttpOnly session cookie, or `null`. Never a token. */
    user?: import('./services/auth/authService.types').AuthUser | null;
  }
}
