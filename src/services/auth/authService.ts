import { apiClient, isApiError } from '../api/apiClient';

import { AUTH_ENDPOINTS, AUTH_SIGN_OUT_EVENT } from './authService.constants';

import type { AuthSession, SignInPayload, SignUpPayload } from './authService.types';

let session: AuthSession | null = null;

const authService = {
  async signIn(payload: SignInPayload): Promise<AuthSession> {
    const { data } = await apiClient.post<AuthSession>(
      AUTH_ENDPOINTS.SIGN_IN,
      payload);
    session = data;
    return data;
  },

  async signUp(payload: SignUpPayload): Promise<AuthSession> {
    const { data } = await apiClient.post<AuthSession>(
      AUTH_ENDPOINTS.SIGN_UP,
      payload);
    session = data;
    return data;
  },

  async signOut(): Promise<void> {
    await apiClient.post<void>(AUTH_ENDPOINTS.SIGN_OUT, undefined).catch((error) => {
      // eslint-disable-next-line no-console
      console.error('[authService] Logout request failed:', error);
    });

    session = null;
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(AUTH_SIGN_OUT_EVENT));
    }
  },

  /**
   * The current user, or `null` after sign-out / a final 401 / a failed `me`.
   * `expiresAt` is the access-token expiry, not the end of the session: the BFF
   * refreshes the token by itself (SPA-036), so an elapsed `expiresAt` does not mean
   * "signed out" (SPA-003, review of #475). Ask `/api/auth/me` again if in doubt.
   */
  getSession(): AuthSession | null {
    return session;
  },

  isAuthenticated(): boolean {
    return authService.getSession() !== null;
  },

  async hydrateFromServer(): Promise<AuthSession | null> {
    try {
      const { data } = await apiClient.get<AuthSession>(AUTH_ENDPOINTS.ME);
      session = data;
      return data;
    } catch (error) {
      session = null;
      if (isApiError(error) && error.status === 401) return null;
      throw error;
    }
  },
};

export default authService;
