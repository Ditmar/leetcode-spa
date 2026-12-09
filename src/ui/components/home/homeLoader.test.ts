import { afterEach, describe, expect, it, vi } from 'vitest';

import { loadHomeData } from './homeLoader';

import type { AuthUser } from '../../../services/auth/authService.types';
import type {
  ProblemListResponse,
  ProblemStats,
} from '../../../services/problems/problemsService.types';
import type { UserStats } from '../../../services/user/userService.types';

const mockUser: AuthUser = {
  id: 'user-1',
  username: 'michael',
  email: 'michael@example.com',
  role: 'user',
};

const mockUserStats: UserStats = {
  totalSolved: 18,
  easySolved: 10,
  mediumSolved: 6,
  hardSolved: 2,
  acceptanceRate: 74,
  currentStreak: 4,
  maxStreak: 9,
  submissionHeatmap: [],
  recentSubmissions: [
    {
      id: 'sub-99',
      problemId: '42',
      problemTitle: 'Trapping Rain Water',
      status: 'Wrong Answer',
      submittedAt: '2026-12-01T15:00:00.000Z',
    },
  ],
};

function createJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('loadHomeData', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('loads public total problems for logged-out visitors without calling personal endpoints', async () => {
    const getProblemStats = vi.fn().mockResolvedValue({
      total: 250,
      solved: 0,
      attempted: 0,
    } satisfies ProblemStats);
    const getProblems = vi.fn();
    const getUserStats = vi.fn();

    const result = await loadHomeData({
      user: null,
      deps: { getProblemStats, getProblems, getUserStats },
    });

    expect(result).toEqual({
      publicStats: {
        totalProblems: 250,
        unavailable: false,
        errorMessage: null,
      },
      personalStats: null,
      lastProblem: null,
    });
    expect(getUserStats).not.toHaveBeenCalled();
    expect(getProblems).not.toHaveBeenCalled();
  });

  it('falls back to problems list meta.total when /problems/stats fails', async () => {
    const getProblemStats = vi.fn().mockRejectedValue({
      status: 401,
      code: 'UNAUTHORIZED',
      message: 'Unauthorized',
    });
    const getProblems = vi.fn().mockResolvedValue({
      data: [],
      meta: { page: 1, pageSize: 1, total: 120, totalPages: 120 },
    } satisfies ProblemListResponse);
    const getUserStats = vi.fn();

    const result = await loadHomeData({
      user: null,
      deps: { getProblemStats, getProblems, getUserStats },
    });

    expect(getProblems).toHaveBeenCalledWith({ page: 1, pageSize: 1 }, undefined);
    expect(result.publicStats).toEqual({
      totalProblems: 120,
      unavailable: false,
      errorMessage: null,
    });
  });

  it('returns an explicit unavailable state without throwing when the API is down', async () => {
    const networkError = { status: 0, code: 'NETWORK_ERROR', message: 'Network failed' };
    const getProblemStats = vi.fn().mockRejectedValue(networkError);
    const getProblems = vi.fn().mockRejectedValue(networkError);
    const getUserStats = vi.fn().mockRejectedValue(networkError);

    const result = await loadHomeData({
      user: null,
      deps: { getProblemStats, getProblems, getUserStats },
    });

    expect(result.publicStats.totalProblems).toBeNull();
    expect(result.publicStats.unavailable).toBe(true);
    expect(result.publicStats.errorMessage).toContain('temporarily unavailable');
    expect(result.personalStats).toBeNull();
    expect(result.lastProblem).toBeNull();
  });

  it('loads public stats, personal progress, and last problem from recentSubmissions for signed-in users', async () => {
    const authConfig = { headers: { Authorization: 'Bearer token-123' } };
    const getProblemStats = vi.fn().mockResolvedValue({
      total: 200,
      solved: 18,
      attempted: 25,
    } satisfies ProblemStats);
    const getProblems = vi.fn();
    const getUserStats = vi.fn().mockResolvedValue(mockUserStats);

    const result = await loadHomeData({
      user: mockUser,
      authConfig,
      deps: { getProblemStats, getProblems, getUserStats },
    });

    expect(getProblemStats).toHaveBeenCalledWith(authConfig);
    expect(getUserStats).toHaveBeenCalledWith(undefined, authConfig);
    expect(getProblems).not.toHaveBeenCalled();
    expect(result).toEqual({
      publicStats: {
        totalProblems: 200,
        unavailable: false,
        errorMessage: null,
      },
      personalStats: {
        solved: 18,
        attempted: 25,
        unavailable: false,
        errorMessage: null,
      },
      lastProblem: {
        id: '42',
        title: 'Trapping Rain Water',
        status: 'Wrong Answer',
        href: '/problems/42',
      },
    });
  });

  it('returns lastProblem as null when recentSubmissions is empty instead of guessing from catalog order', async () => {
    const getProblemStats = vi.fn().mockResolvedValue({
      total: 100,
      solved: 5,
      attempted: 7,
    } satisfies ProblemStats);
    const getUserStats = vi.fn().mockResolvedValue({
      ...mockUserStats,
      recentSubmissions: [],
    });
    const getProblems = vi.fn();

    const result = await loadHomeData({
      user: mockUser,
      deps: { getProblemStats, getProblems, getUserStats },
    });

    expect(getProblems).not.toHaveBeenCalled();
    expect(result.lastProblem).toBeNull();
  });

  it('marks personal stats as unavailable without throwing during an API outage', async () => {
    const error = { status: 503, code: 'SERVICE_UNAVAILABLE', message: 'API down' };
    const getProblemStats = vi.fn().mockRejectedValue(error);
    const getProblems = vi.fn().mockRejectedValue(error);
    const getUserStats = vi.fn().mockRejectedValue(error);

    const result = await loadHomeData({
      user: mockUser,
      deps: { getProblemStats, getProblems, getUserStats },
    });

    expect(getProblems).toHaveBeenCalledTimes(1);
    expect(result.publicStats.unavailable).toBe(true);
    expect(result.personalStats).toEqual({
      solved: null,
      attempted: null,
      unavailable: true,
      errorMessage: expect.stringContaining('could not be loaded'),
    });
    expect(result.lastProblem).toBeNull();
  });

  describe('real api-leetcode response shapes (stubbed fetch)', () => {
    it('reads meta.total for signed-out visitors when /problems/stats returns 401 and /problems returns { data, meta }', async () => {
      const fetchMock = vi.fn(async (input: string | URL | Request) => {
        const url =
          typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;

        if (url.includes('/problems/stats')) {
          return createJsonResponse({ message: 'Unauthorized' }, 401);
        }

        if (url.includes('/problems?')) {
          return createJsonResponse({
            data: [
              {
                id: '550e8400-e29b-41d4-a716-446655440000',
                number: 1,
                slug: 'two-sum',
                title: 'Two Sum',
                difficulty: 'easy',
                tags: ['array'],
                status: 'unsolved',
                acceptanceRate: 60,
              },
            ],
            meta: { page: 1, pageSize: 1, total: 42, totalPages: 42 },
          });
        }

        return createJsonResponse({ message: 'Unexpected route' }, 404);
      });

      vi.stubGlobal('fetch', fetchMock);

      const result = await loadHomeData({ user: null });

      expect(result).toEqual({
        publicStats: {
          totalProblems: 42,
          unavailable: false,
          errorMessage: null,
        },
        personalStats: null,
        lastProblem: null,
      });
    });

    it('reads direct { total, solved, attempted, unsolved } from /problems/stats for signed-in users without falling back to catalog order', async () => {
      const fetchMock = vi.fn(async (input: string | URL | Request) => {
        const url =
          typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;

        if (url.includes('/problems/stats')) {
          return createJsonResponse({
            total: 42,
            solved: 5,
            attempted: 3,
            unsolved: 34,
          });
        }

        if (url.includes('/users/me/stats')) {
          return createJsonResponse({ message: 'Not found' }, 404);
        }

        return createJsonResponse({ message: 'Unexpected route' }, 404);
      });

      vi.stubGlobal('fetch', fetchMock);

      const result = await loadHomeData({
        user: mockUser,
        authConfig: { headers: { Authorization: 'Bearer token-123' } },
      });

      expect(result).toEqual({
        publicStats: {
          totalProblems: 42,
          unavailable: false,
          errorMessage: null,
        },
        personalStats: {
          solved: 5,
          attempted: 3,
          unavailable: false,
          errorMessage: null,
        },
        lastProblem: null,
      });
      expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/problems?'))).toBe(false);
    });

    it('reads ADR-003 enveloped /problems/stats and /users/me/stats recentSubmissions for signed-in users', async () => {
      const fetchMock = vi.fn(async (input: string | URL | Request) => {
        const url =
          typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;

        if (url.includes('/problems/stats')) {
          return createJsonResponse({
            data: { total: 42, solved: 5, attempted: 3 },
          });
        }

        if (url.includes('/users/me/stats')) {
          return createJsonResponse({
            data: mockUserStats,
          });
        }

        return createJsonResponse({ message: 'Unexpected route' }, 404);
      });

      vi.stubGlobal('fetch', fetchMock);

      const result = await loadHomeData({
        user: mockUser,
        authConfig: { headers: { Authorization: 'Bearer token-123' } },
      });

      expect(result).toEqual({
        publicStats: {
          totalProblems: 42,
          unavailable: false,
          errorMessage: null,
        },
        personalStats: {
          solved: 5,
          attempted: 3,
          unavailable: false,
          errorMessage: null,
        },
        lastProblem: {
          id: '42',
          title: 'Trapping Rain Water',
          status: 'Wrong Answer',
          href: '/problems/42',
        },
      });
    });
  });
});
