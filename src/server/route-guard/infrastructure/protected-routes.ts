/**
 * Pages that need a logged-in user (SPA-007). Add new private pages here.
 *
 * `/problems/*` submit actions are not pages: they are `POST /api/...` calls, and the
 * BFF proxy (SPA-036) already answers `401` without a session.
 */
export const PROTECTED_ROUTES: readonly string[] = [
  '/profile/*',
  '/settings/*',
  '/tests/*',
  '/submissions/*',
];
