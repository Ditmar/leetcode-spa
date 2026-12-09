import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { userService } from './userService';

const mockApiResponse = <T>(data: T) => ({ data });

describe('userService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.stubGlobal('fetch', vi.fn());
  });

  describe('getProfile', () => {
    it('returns current user profile', async () => {
      const profile = {
        id: '1',
        username: 'adrian',
        email: 'adrian@example.com',
        joinedAt: '2024-01-01',
        role: 'user',
        badges: [],
        stats: { totalSolved: 10, acceptanceRate: 100 },
      };

      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => mockApiResponse(profile),
      } as Response);

      const result = await userService.getProfile();
      expect(result.username).toBe('adrian');
      expect(result.id).toBe('1');
    });

    it('returns public profile by id', async () => {
      const profile = {
        id: '2',
        username: 'sofi',
        email: 'sofi@example.com',
        joinedAt: '2024-01-01',
        role: 'user',
        badges: [],
        stats: { totalSolved: 20, acceptanceRate: 100 },
      };

      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => mockApiResponse(profile),
      } as Response);

      const result = await userService.getProfile('2');
      expect(result.username).toBe('sofi');
    });
  });

  describe('getStats', () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it('normalizes heatmap to 365 days using UTC dates consistently', async () => {
      vi.useFakeTimers();
      // Dec 2, 2026 02:30 UTC (still Dec 1 in UTC-4)
      vi.setSystemTime(new Date('2026-12-02T02:30:00.000Z'));

      const stats = {
        totalSolved: 10,
        easySolved: 5,
        mediumSolved: 3,
        hardSolved: 2,
        acceptanceRate: 90,
        currentStreak: 5,
        maxStreak: 10,
        submissionHeatmap: [
          { date: '2026-12-02', count: 4 },
          { date: '2026-12-01T18:00:00.000Z', count: 2 },
        ],
        recentSubmissions: [],
      };

      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => mockApiResponse(stats),
      } as Response);

      const result = await userService.getStats();
      expect(result.submissionHeatmap).toHaveLength(365);
      expect(result.submissionHeatmap[0]).toEqual({ date: '2025-12-03', count: 0 });
      expect(result.submissionHeatmap[363]).toEqual({ date: '2026-12-01', count: 2 });
      expect(result.submissionHeatmap[364]).toEqual({ date: '2026-12-02', count: 4 });
    });
  });

  describe('getPreferences and deleteAccount', () => {
    it('fetches preferences without requiring a config argument and merges defaults', async () => {
      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => mockApiResponse({ theme: 'dark' }),
      } as Response);

      const prefs = await userService.getPreferences();

      expect(prefs).toEqual({
        defaultLanguage: 'javascript',
        theme: 'dark',
        editorFontSize: 14,
        editorTabSize: 2,
      });
    });

    it('sends confirmationPassword in the DELETE /users/me request body, not in headers', async () => {
      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        status: 204,
      } as Response);

      await userService.deleteAccount({ confirmationPassword: 'secret-password' });

      const [url, init] = vi.mocked(fetch).mock.calls[0] as [string, RequestInit];
      expect(url).toBe('/api/users/me');
      expect(init.method).toBe('DELETE');
      expect(init.body).toBe(JSON.stringify({ confirmationPassword: 'secret-password' }));
      expect((init.headers as Record<string, string>)['X-Confirmation-Password']).toBeUndefined();
    });
  });

  describe('validations', () => {
    it('throws when updateProfile payload is empty', async () => {
      await expect(userService.updateProfile({})).rejects.toMatchObject({
        code: 'VALIDATION_ERROR',
        message: 'Payload cannot be empty.',
      });
    });

    it('throws when updatePreferences payload is empty', async () => {
      await expect(userService.updatePreferences({})).rejects.toMatchObject({
        code: 'VALIDATION_ERROR',
        message: 'Payload cannot be empty.',
      });
    });

    it('throws when defaultLanguage selection is invalid', async () => {
      await expect(
        userService.updatePreferences({ defaultLanguage: 'ruby' as unknown as 'javascript' })
      ).rejects.toMatchObject({
        code: 'VALIDATION_ERROR',
        message: 'Invalid language selection.',
      });
    });

    it('throws when deleteAccount confirmationPassword is only whitespaces', async () => {
      await expect(
        userService.deleteAccount({ confirmationPassword: '     ' })
      ).rejects.toMatchObject({
        code: 'VALIDATION_ERROR',
        message: 'Confirmation password is required for account deletion.',
      });
    });

    it('throws when deleteAccount confirmationPassword is below 6 characters', async () => {
      await expect(
        userService.deleteAccount({ confirmationPassword: '12345' })
      ).rejects.toMatchObject({
        code: 'VALIDATION_ERROR',
        message: 'Confirmation password must be at least 6 characters long.',
      });
    });

    it('throws when displayName exceeds 50 characters', async () => {
      await expect(
        userService.updateProfile({ displayName: 'a'.repeat(51) })
      ).rejects.toMatchObject({
        code: 'VALIDATION_ERROR',
        message: 'Display name cannot exceed 50 characters.',
      });
    });

    it('throws when bio exceeds 256 characters', async () => {
      await expect(userService.updateProfile({ bio: 'a'.repeat(257) })).rejects.toMatchObject({
        code: 'VALIDATION_ERROR',
        message: 'Bio cannot exceed 256 characters.',
      });
    });

    it('throws when editorFontSize is below 12 or above 24', async () => {
      await expect(userService.updatePreferences({ editorFontSize: 11 })).rejects.toMatchObject({
        code: 'VALIDATION_ERROR',
        message: 'Font size must be between 12 and 24.',
      });
      await expect(userService.updatePreferences({ editorFontSize: 25 })).rejects.toMatchObject({
        code: 'VALIDATION_ERROR',
        message: 'Font size must be between 12 and 24.',
      });
    });

    it('throws when theme selection is invalid', async () => {
      await expect(
        userService.updatePreferences({ theme: 'invalid-theme' as unknown as 'light' })
      ).rejects.toMatchObject({
        code: 'VALIDATION_ERROR',
      });
    });

    it('throws when editorTabSize is not 2 or 4', async () => {
      await expect(
        userService.updatePreferences({ editorTabSize: 3 as unknown as 2 })
      ).rejects.toMatchObject({
        code: 'VALIDATION_ERROR',
        message: 'Tab size must be either 2 or 4.',
      });
    });

    it('throws when avatar file format is not allowed', async () => {
      const invalidFile = new File([''], 'malicious.exe', { type: 'application/x-msdownload' });
      await expect(userService.uploadAvatar(invalidFile)).rejects.toMatchObject({
        code: 'VALIDATION_ERROR',
        message: 'Invalid image format. Only JPEG, PNG, and WEBP are allowed.',
      });
    });

    it('throws when avatar file size exceeds 2MB', async () => {
      const heavyPayload = 'a'.repeat(2 * 1024 * 1024 + 1);
      const largeFile = new File([heavyPayload], 'avatar.png', { type: 'image/png' });
      await expect(userService.uploadAvatar(largeFile)).rejects.toMatchObject({
        code: 'VALIDATION_ERROR',
        message: 'Image size exceeds the maximum limit of 2MB.',
      });
    });

    it('throws when deleteAccount is missing confirmationPassword', async () => {
      await expect(userService.deleteAccount({ confirmationPassword: '' })).rejects.toMatchObject({
        code: 'VALIDATION_ERROR',
      });
    });
  });
});
