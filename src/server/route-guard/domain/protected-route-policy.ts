/** Port: decides which page paths need a logged-in user. */
export interface ProtectedRoutePolicy {
  requiresAuth(pathname: string): boolean;
}
