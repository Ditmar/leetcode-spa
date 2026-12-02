import { isApiError } from '../../../services/api/apiClient';
import { userService } from '../../../services/user/userService';

import type { RequestConfig } from '../../../services/api/apiClient.types';
import type {
  UserPreferences,
  UserProfile,
  UserStats,
} from '../../../services/user/userService.types';

export type OwnProfilePageResult =
  | {
      kind: 'ok';
      status: 200;
      profile: UserProfile;
      stats: UserStats | null;
      statsError: boolean;
    }
  | {
      kind: 'unauthenticated';
      status: 200;
    }
  | {
      kind: 'error';
      status: 503;
    };

export type PublicProfilePageResult =
  | {
      kind: 'ok';
      status: 200;
      profile: UserProfile;
      isOwnProfile: boolean;
      stats: UserStats | null;
      statsError: boolean;
    }
  | {
      kind: 'not-found';
      status: 404;
    }
  | {
      kind: 'error';
      status: 503;
    };

export type SettingsPageResult =
  | {
      kind: 'ok';
      status: 200;
      profile: UserProfile;
      preferences: UserPreferences;
    }
  | {
      kind: 'unauthenticated';
      status: 200;
    }
  | {
      kind: 'error';
      status: 503;
    };

/**
 * Loads the signed-in user's own `/profile` data on SSR.
 * When `authConfig` is missing or expired (401), returns `unauthenticated` with HTTP 200
 * so the client island can try session recovery via `/api/auth/me` or show a sign-in prompt.
 */
export async function loadOwnProfilePage(
  authConfig?: RequestConfig
): Promise<OwnProfilePageResult> {
  if (!authConfig) {
    return { kind: 'unauthenticated', status: 200 };
  }

  const [profileResult, statsResult] = await Promise.allSettled([
    userService.getProfile(undefined, authConfig),
    userService.getStats(authConfig),
  ]);

  if (profileResult.status === 'rejected') {
    const err = profileResult.reason;
    if (isApiError(err) && err.status === 401) {
      return { kind: 'unauthenticated', status: 200 };
    }
    return { kind: 'error', status: 503 };
  }

  if (!profileResult.value || !profileResult.value.id) {
    return { kind: 'error', status: 503 };
  }

  return {
    kind: 'ok',
    status: 200,
    profile: profileResult.value,
    stats: statsResult.status === 'fulfilled' ? statsResult.value : null,
    statsError: statsResult.status === 'rejected',
  };
}

/**
 * Loads a public `/profile/[id]` page. Detailed stats (`/users/me/stats`) are fetched
 * only when the viewer is the profile owner; `/users/:id/stats` is intentionally never called
 * per ADR-003.
 */
export async function loadPublicProfilePage(
  userId: string | undefined,
  authConfig?: RequestConfig,
  viewerId?: string
): Promise<PublicProfilePageResult> {
  const trimmedId = userId?.trim();
  if (!trimmedId) {
    return { kind: 'not-found', status: 404 };
  }

  let profile: UserProfile;
  try {
    profile = await userService.getProfile(trimmedId, authConfig);
  } catch (err) {
    if (isApiError(err) && err.status === 404) {
      return { kind: 'not-found', status: 404 };
    }
    return { kind: 'error', status: 503 };
  }

  if (!profile || !profile.id) {
    return { kind: 'not-found', status: 404 };
  }

  const isOwnProfile = Boolean(viewerId && profile.id === viewerId);
  let stats: UserStats | null = null;
  let statsError = false;

  if (isOwnProfile && authConfig) {
    try {
      stats = await userService.getStats(authConfig);
    } catch {
      statsError = true;
    }
  }

  return {
    kind: 'ok',
    status: 200,
    profile,
    isOwnProfile,
    stats,
    statsError,
  };
}

/**
 * Loads `/settings` data on SSR when an auth config is available.
 */
export async function loadSettingsPage(authConfig?: RequestConfig): Promise<SettingsPageResult> {
  if (!authConfig) {
    return { kind: 'unauthenticated', status: 200 };
  }

  try {
    const [profile, preferences] = await Promise.all([
      userService.getProfile(undefined, authConfig),
      userService.getPreferences(authConfig),
    ]);

    if (!profile || !profile.id) {
      return { kind: 'error', status: 503 };
    }

    return {
      kind: 'ok',
      status: 200,
      profile,
      preferences,
    };
  } catch (err) {
    if (isApiError(err) && err.status === 401) {
      return { kind: 'unauthenticated', status: 200 };
    }
    return { kind: 'error', status: 503 };
  }
}
