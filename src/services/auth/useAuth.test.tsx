import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import authService from './authService.active';
import { AUTH_SIGN_OUT_EVENT } from './authService.constants';
import { useAuth } from './useAuth';

import type { AuthSession } from './authService.types';

vi.mock('./authService.active', () => ({
  default: {
    hydrateFromServer: vi.fn(),
    signIn: vi.fn(),
    signUp: vi.fn(),
    signOut: vi.fn(),
  },
}));

const session: AuthSession = {
  user: { id: 'u1', username: 'erick', email: 'erick@test.dev', role: 'user' },
  expiresAt: Date.now() + 60_000,
};

function Probe() {
  const { isAuthenticated, isLoading, user } = useAuth();
  if (isLoading) return <p>loading</p>;
  return <p>{isAuthenticated ? `signed-in:${user?.username}` : 'signed-out'}</p>;
}

describe('useAuth without a provider', () => {
  afterEach(() => vi.clearAllMocks());

  it('uses the user rendered by Astro before making a session request', () => {
    document.body.dataset.authUser = JSON.stringify(session.user);
    try {
      render(<Probe />);
      expect(screen.getByText('signed-in:erick')).toBeInTheDocument();
      expect(authService.hydrateFromServer).not.toHaveBeenCalled();
    } finally {
      delete document.body.dataset.authUser;
    }
  });

  it('is signed in when the server session (/api/auth/me) has a user', async () => {
    vi.mocked(authService.hydrateFromServer).mockResolvedValue(session);
    render(<Probe />);
    expect(await screen.findByText('signed-in:erick')).toBeInTheDocument();
  });

  it('is signed out when there is no server session', async () => {
    vi.mocked(authService.hydrateFromServer).mockResolvedValue(null);
    render(<Probe />);
    expect(await screen.findByText('signed-out')).toBeInTheDocument();
  });

  it('switches to signed out when the sign-out event fires (final 401 from the BFF)', async () => {
    vi.mocked(authService.hydrateFromServer).mockResolvedValue(session);
    render(<Probe />);
    await screen.findByText('signed-in:erick');

    act(() => {
      window.dispatchEvent(new CustomEvent(AUTH_SIGN_OUT_EVENT));
    });

    await waitFor(() => expect(screen.getByText('signed-out')).toBeInTheDocument());
  });

  it('stops listening to the sign-out event after unmount', async () => {
    vi.mocked(authService.hydrateFromServer).mockResolvedValue(null);
    const remove = vi.spyOn(window, 'removeEventListener');
    const { unmount } = render(<Probe />);
    await screen.findByText('signed-out');

    unmount();

    expect(remove).toHaveBeenCalledWith(AUTH_SIGN_OUT_EVENT, expect.any(Function));
  });
});
