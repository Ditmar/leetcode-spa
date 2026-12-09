import { beforeEach, describe, expect, it, vi } from 'vitest';

import { userService } from '../../../services/user/userService';

import { loadOwnProfilePage, loadPublicProfilePage, loadSettingsPage } from './profileLoader';

import type { ApiError } from '../../../services/api/apiClient.types';
import type {
  UserPreferences,
  UserProfile,
  UserStats,
} from '../../../services/user/userService.types';

const mockProfile: UserProfile = {
  id: 'user-1',
  username: 'machuran',
  email: 'machuran@example.com',
  displayName: 'Mauricio',
  bio: 'Full-stack learner',
  avatarUrl: 'https://example.com/avatar.png',
  joinedAt: '2026-01-15T00:00:00.000Z',
  role: 'user',
  badges: [{ id: 'b1', name: 'First Solve', iconUrl: '', earnedAt: '2026-02-01T00:00:00.000Z' }],
  stats: { totalSolved: 15, acceptanceRate: 75 },
};

const mockStats: UserStats = {
  totalSolved: 15,
  easySolved: 10,
  mediumSolved: 4,
  hardSolved: 1,
  acceptanceRate: 75,
  currentStreak: 3,
  maxStreak: 7,
  submissionHeatmap: [{ date: '2026-12-01', count: 2 }],
  recentSubmissions: [],
};

const mockPrefs: UserPreferences = {
  defaultLanguage: 'typescript' as unknown as 'javascript',
  theme: 'dark',
  editorFontSize: 16,
  editorTabSize: 4,
};

const authConfig = { headers: { Authorization: 'Bearer token-1' } };

describe('profileLoader', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('loadOwnProfilePage', () => {
    it('returns unauthenticated when authConfig is missing', async () => {
      const result = await loadOwnProfilePage(undefined);
      expect(result).toEqual({ kind: 'unauthenticated', status: 200 });
    });

    it('returns ok with profile and stats when authenticated', async () => {
      vi.spyOn(userService, 'getProfile').mockResolvedValue(mockProfile);
      vi.spyOn(userService, 'getStats').mockResolvedValue(mockStats);

      const result = await loadOwnProfilePage(authConfig);
      expect(result).toEqual({
        kind: 'ok',
        status: 200,
        profile: mockProfile,
        stats: mockStats,
        statsError: false,
      });
    });

    it('keeps profile ok and flags statsError if stats fail', async () => {
      vi.spyOn(userService, 'getProfile').mockResolvedValue(mockProfile);
      vi.spyOn(userService, 'getStats').mockRejectedValue(new Error('Stats down'));

      const result = await loadOwnProfilePage(authConfig);
      expect(result).toEqual({
        kind: 'ok',
        status: 200,
        profile: mockProfile,
        stats: null,
        statsError: true,
      });
    });

    it('returns unauthenticated when profile returns 401 and 503 on server errors', async () => {
      const api401: ApiError = { status: 401, code: 'UNAUTHORIZED', message: 'Expired' };
      vi.spyOn(userService, 'getProfile').mockRejectedValueOnce(api401);
      vi.spyOn(userService, 'getStats').mockRejectedValueOnce(api401);
      await expect(loadOwnProfilePage(authConfig)).resolves.toEqual({
        kind: 'unauthenticated',
        status: 200,
      });

      const api500: ApiError = { status: 500, code: 'INTERNAL_SERVER_ERROR', message: 'Boom' };
      vi.spyOn(userService, 'getProfile').mockRejectedValueOnce(api500);
      vi.spyOn(userService, 'getStats').mockRejectedValueOnce(api500);
      await expect(loadOwnProfilePage(authConfig)).resolves.toEqual({
        kind: 'error',
        status: 503,
      });
    });
  });

  describe('loadPublicProfilePage', () => {
    it('returns 404 when userId is empty or API responds with 404', async () => {
      await expect(loadPublicProfilePage('')).resolves.toEqual({ kind: 'not-found', status: 404 });

      const api404: ApiError = { status: 404, code: 'NOT_FOUND', message: 'Not found' };
      vi.spyOn(userService, 'getProfile').mockRejectedValue(api404);
      await expect(loadPublicProfilePage('unknown-id')).resolves.toEqual({
        kind: 'not-found',
        status: 404,
      });
    });

    it('returns 503 when API fails with non-404 error', async () => {
      vi.spyOn(userService, 'getProfile').mockRejectedValue(new Error('Network error'));
      await expect(loadPublicProfilePage('user-2')).resolves.toEqual({
        kind: 'error',
        status: 503,
      });
    });

    it('does not call getStats when viewing another user profile', async () => {
      const otherUser = { ...mockProfile, id: 'user-2', username: 'alice' };
      vi.spyOn(userService, 'getProfile').mockResolvedValue(otherUser);
      const getStatsSpy = vi.spyOn(userService, 'getStats');

      const result = await loadPublicProfilePage('user-2', authConfig, 'user-1');

      expect(getStatsSpy).not.toHaveBeenCalled();
      expect(result).toEqual({
        kind: 'ok',
        status: 200,
        profile: otherUser,
        isOwnProfile: false,
        stats: null,
        statsError: false,
      });
    });

    it('fetches stats when viewing own profile via public route', async () => {
      vi.spyOn(userService, 'getProfile').mockResolvedValue(mockProfile);
      vi.spyOn(userService, 'getStats').mockResolvedValue(mockStats);

      const result = await loadPublicProfilePage('user-1', authConfig, 'user-1');
      expect(result).toMatchObject({
        kind: 'ok',
        isOwnProfile: true,
        stats: mockStats,
      });
    });
  });

  describe('loadSettingsPage', () => {
    it('loads profile and preferences when authenticated', async () => {
      vi.spyOn(userService, 'getProfile').mockResolvedValue(mockProfile);
      vi.spyOn(userService, 'getPreferences').mockResolvedValue(mockPrefs);

      const result = await loadSettingsPage(authConfig);
      expect(result).toEqual({
        kind: 'ok',
        status: 200,
        profile: mockProfile,
        preferences: mockPrefs,
      });
    });
  });
});
