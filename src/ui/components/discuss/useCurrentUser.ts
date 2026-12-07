import { useEffect, useState } from 'react';

import authService from '../../../services/auth/authService.active';

import type { AuthUser } from '../../../services/auth/authService.types';

export function useCurrentUser(): { user: AuthUser | null; isReady: boolean } {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isActive = true;

    authService
      .hydrateFromServer()
      .then((session) => {
        if (isActive) setUser(session?.user ?? null);
      })
      .catch(() => {
        if (isActive) setUser(null);
      })
      .finally(() => {
        if (isActive) setIsReady(true);
      });

    return () => {
      isActive = false;
    };
  }, []);

  return { user, isReady };
}
