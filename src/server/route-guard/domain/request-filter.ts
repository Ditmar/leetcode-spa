/** Port: requests the guard ignores completely (no session lookup, no redirect). */
export interface RequestFilter {
  shouldSkip(pathname: string): boolean;
}
