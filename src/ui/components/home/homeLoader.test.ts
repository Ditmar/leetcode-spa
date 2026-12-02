import { describe, expect, it, vi } from 'vitest';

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

describe('loadHomeData', () => {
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
      status: 404,
      code: 'NOT_FOUND',
      message: 'Endpoint not implemented',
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

  it('falls back to the latest attempted problem when recentSubmissions is empty', async () => {
    const getProblemStats = vi.fn().mockResolvedValue({
      total: 100,
      solved: 5,
      attempted: 7,
    } satisfies ProblemStats);
    const getUserStats = vi.fn().mockResolvedValue({
      ...mockUserStats,
      recentSubmissions: [],
    });
    const getProblems = vi.fn().mockResolvedValue({
      data: [
        {
          id: 7,
          title: 'Two Sum',
          difficulty: 'Easy',
          tags: ['Array'],
          status: 'attempted',
        },
      ],
      meta: { page: 1, pageSize: 1, total: 7, totalPages: 7 },
    } satisfies ProblemListResponse);

    const result = await loadHomeData({
      user: mockUser,
      deps: { getProblemStats, getProblems, getUserStats },
    });

    expect(getProblems).toHaveBeenCalledWith(
      { status: 'attempted', page: 1, pageSize: 1 },
      undefined
    );
    expect(result.lastProblem).toEqual({
      id: '7',
      title: 'Two Sum',
      status: 'attempted',
      href: '/problems/7',
    });
  });

  it('derives solved, attempted, and last problem from /problems filters when stats endpoints return 404', async () => {
    const notFound = { status: 404, code: 'NOT_FOUND', message: 'Not found' };
    const getProblemStats = vi.fn().mockRejectedValue(notFound);
    const getUserStats = vi.fn().mockRejectedValue(notFound);
    const getProblems = vi
      .fn()
      .mockResolvedValueOnce({
        data: [],
        meta: { page: 1, pageSize: 1, total: 90, totalPages: 90 },
      } satisfies ProblemListResponse)
      .mockResolvedValueOnce({
        data: [],
        meta: { page: 1, pageSize: 1, total: 0, totalPages: 0 },
      } satisfies ProblemListResponse)
      .mockResolvedValueOnce({
        data: [
          {
            id: 12,
            title: 'Valid Parentheses',
            difficulty: 'Easy',
            tags: ['Stack'],
            status: 'solved',
          },
        ],
        meta: { page: 1, pageSize: 1, total: 4, totalPages: 4 },
      } satisfies ProblemListResponse);

    const result = await loadHomeData({
      user: mockUser,
      deps: { getProblemStats, getProblems, getUserStats },
    });

    expect(result).toEqual({
      publicStats: {
        totalProblems: 90,
        unavailable: false,
        errorMessage: null,
      },
      personalStats: {
        solved: 4,
        attempted: 0,
        unavailable: false,
        errorMessage: null,
      },
      lastProblem: {
        id: '12',
        title: 'Valid Parentheses',
        status: 'solved',
        href: '/problems/12',
      },
    });
  });

  it('marks personal stats as unavailable without repeating failed /problems calls during an API outage', async () => {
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
});
