import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '../api/apiClient';

import { contestsService } from './contestsService';

import type { ApiError, ApiResponse, Contest, ContestDetail, LeaderboardEntry } from '../../types';

vi.mock('../api/apiClient', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  },
}));

const mockedGet = vi.mocked(apiClient.get);
const mockedPost = vi.mocked(apiClient.post);
const mockedDelete = vi.mocked(apiClient.delete);

const CONTEST_ID_1 = '650e8400-e29b-41d4-a716-446655440001';
const CONTEST_ID_2 = '650e8400-e29b-41d4-a716-446655440002';
const CONTEST_ID_5 = '650e8400-e29b-41d4-a716-446655440005';
const CONTEST_ID_7 = '650e8400-e29b-41d4-a716-446655440007';
const CONTEST_ID_10 = '650e8400-e29b-41d4-a716-446655440010';
const CONTEST_ID_11 = '650e8400-e29b-41d4-a716-446655440011';
const CONTEST_ID_15 = '650e8400-e29b-41d4-a716-446655440015';
const CONTEST_ID_16 = '650e8400-e29b-41d4-a716-446655440016';
const CONTEST_ID_999 = '650e8400-e29b-41d4-a716-446655440999';

const defaultMeta = {
  page: 1,
  pageSize: 10,
  total: 1,
  totalPages: 1,
};

function createApiResponse<T>(data: T, meta?: ApiResponse<T>['meta']): ApiResponse<T> {
  return {
    data,
    ...(meta ? { meta } : {}),
  };
}

function createApiError(overrides: Partial<ApiError> = {}): ApiError {
  return {
    status: 500,
    code: 'INTERNAL_SERVER_ERROR',
    message: 'Unexpected server error',
    ...overrides,
  };
}

function createContest(overrides: Partial<Contest> = {}): Contest {
  return {
    id: CONTEST_ID_1,
    title: 'Weekly Contest 1',
    description: 'Contest description',
    status: 'upcoming',
    startTime: '2026-05-10T10:00:00.000Z',
    endTime: '2026-05-10T12:00:00.000Z',
    participantsCount: 0,
    ...overrides,
  };
}

function createContestDetail(overrides: Partial<ContestDetail> = {}): ContestDetail {
  return {
    ...createContest(),
    problems: [],
    ...overrides,
  };
}

function createLeaderboardEntry(overrides: Partial<LeaderboardEntry> = {}): LeaderboardEntry {
  return {
    rank: 1,
    userId: 'user-1',
    username: 'alice',
    avatarUrl: 'https://example.com/avatar.png',
    score: 400,
    finishTime: '2026-05-10T11:30:00.000Z',
    ...overrides,
  };
}

function parseRequestPath(path: string): { pathname: string; params: URLSearchParams } {
  const [pathname, queryString = ''] = path.split('?');

  return {
    pathname,
    params: new URLSearchParams(queryString),
  };
}

describe('contestsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns contests without filters by default', async () => {
    const contests = [
      createContest({
        id: CONTEST_ID_1,
        title: 'Weekly Contest 1',
        status: 'active',
      }),
    ];

    mockedGet.mockResolvedValueOnce(createApiResponse<Contest[]>(contests, defaultMeta));

    const result = await contestsService.getContests();

    expect(mockedGet).toHaveBeenCalledWith('/contests', undefined);
    expect(result).toEqual({
      data: contests,
      meta: defaultMeta,
    });
  });

  it('returns contests using filters and forwards the server auth config', async () => {
    const contests = [
      createContest({
        id: CONTEST_ID_2,
        title: 'Weekly Contest 2',
        status: 'active',
        startTime: '2026-05-11T10:00:00.000Z',
        endTime: '2026-05-11T12:00:00.000Z',
      }),
    ];

    mockedGet.mockResolvedValueOnce(createApiResponse<Contest[]>(contests, defaultMeta));

    await contestsService.getContests(
      {
        status: 'active',
        page: 2,
        pageSize: 5,
      },
      {
        config: { headers: { Authorization: 'Bearer test-token' } },
      }
    );

    const [requestPath, requestConfig] = mockedGet.mock.calls[0] as [
      string,
      { headers: { Authorization: string } } | undefined,
    ];
    const { pathname, params } = parseRequestPath(requestPath);

    expect(pathname).toBe('/contests');
    expect(params.get('status')).toBe('active');
    expect(params.get('page')).toBe('2');
    expect(params.get('pageSize')).toBe('5');
    expect(requestConfig).toEqual({
      headers: {
        Authorization: 'Bearer test-token',
      },
    });
  });

  it('returns contest detail and forwards the server auth config', async () => {
    mockedGet.mockResolvedValueOnce(
      createApiResponse<ContestDetail>(
        createContestDetail({
          id: CONTEST_ID_7,
          title: 'Weekly Contest 7',
          isRegistered: true,
        })
      )
    );

    const result = await contestsService.getContestById(CONTEST_ID_7, {
      config: { headers: { Authorization: 'Bearer test-token' } },
    });

    expect(mockedGet).toHaveBeenCalledWith(`/contests/${CONTEST_ID_7}`, {
      headers: {
        Authorization: 'Bearer test-token',
      },
    });
    expect(result.isRegistered).toBe(true);
  });

  it('throws when getContestById fails', async () => {
    const apiError = createApiError({
      status: 404,
      code: 'NOT_FOUND',
      message: 'Contest not found',
    });

    mockedGet.mockRejectedValueOnce(apiError);

    await expect(contestsService.getContestById(CONTEST_ID_999)).rejects.toEqual(apiError);
    expect(mockedGet).toHaveBeenCalledWith(`/contests/${CONTEST_ID_999}`, undefined);
  });

  it('joins a contest successfully', async () => {
    mockedGet.mockResolvedValueOnce(
      createApiResponse<ContestDetail>(
        createContestDetail({
          id: CONTEST_ID_10,
          title: 'Weekly Contest 10',
          status: 'upcoming',
          startTime: '2026-05-25T10:00:00.000Z',
          endTime: '2026-05-25T12:00:00.000Z',
        })
      )
    );

    mockedPost.mockResolvedValueOnce(createApiResponse<null>(null));

    await expect(contestsService.joinContest(CONTEST_ID_10)).resolves.toBeUndefined();
    expect(mockedGet).toHaveBeenCalledWith(`/contests/${CONTEST_ID_10}`, undefined);
    expect(mockedPost).toHaveBeenCalledWith(`/contests/${CONTEST_ID_10}/register`, null, undefined);
  });

  it('does not attempt registration when contest detail request fails in joinContest', async () => {
    const apiError = createApiError({
      status: 404,
      code: 'NOT_FOUND',
      message: 'Contest not found',
    });

    mockedGet.mockRejectedValueOnce(apiError);

    await expect(contestsService.joinContest(CONTEST_ID_10)).rejects.toEqual(apiError);
    expect(mockedPost).not.toHaveBeenCalled();
  });

  it('throws when contest is closed in joinContest', async () => {
    mockedGet.mockResolvedValueOnce(
      createApiResponse<ContestDetail>(
        createContestDetail({
          id: CONTEST_ID_11,
          title: 'Weekly Contest 11',
          status: 'active',
        })
      )
    );

    await expect(contestsService.joinContest(CONTEST_ID_11)).rejects.toEqual({
      status: 409,
      code: 'CONTEST_CLOSED',
      message: 'Contest is not open for registration',
    });
    expect(mockedPost).not.toHaveBeenCalled();
  });

  it('throws when user is already registered in joinContest', async () => {
    mockedGet.mockResolvedValueOnce(
      createApiResponse<ContestDetail>(
        createContestDetail({
          id: CONTEST_ID_10,
          title: 'Weekly Contest 10',
          status: 'upcoming',
          startTime: '2026-05-25T10:00:00.000Z',
          endTime: '2026-05-25T12:00:00.000Z',
        })
      )
    );

    const apiError = createApiError({
      status: 409,
      code: 'ALREADY_REGISTERED',
      message: 'User already registered',
    });

    mockedPost.mockRejectedValueOnce(apiError);

    await expect(contestsService.joinContest(CONTEST_ID_10)).rejects.toEqual(apiError);
    expect(mockedPost).toHaveBeenCalledWith(`/contests/${CONTEST_ID_10}/register`, null, undefined);
  });

  it('returns leaderboard entries with pagination metadata', async () => {
    const entries = [createLeaderboardEntry()];
    const meta = {
      page: 2,
      pageSize: 5,
      total: 20,
      totalPages: 4,
    };

    mockedGet.mockResolvedValueOnce(createApiResponse<LeaderboardEntry[]>(entries, meta));

    const result = await contestsService.getLeaderboard(CONTEST_ID_5, 2);

    const [requestPath] = mockedGet.mock.calls[0] as [string, unknown];
    const { pathname, params } = parseRequestPath(requestPath);

    expect(pathname).toBe(`/contests/${CONTEST_ID_5}/leaderboard`);
    expect(params.get('page')).toBe('2');
    expect(result).toEqual({
      data: entries,
      meta,
    });
  });

  it('leaves a contest successfully', async () => {
    mockedGet.mockResolvedValueOnce(
      createApiResponse<ContestDetail>(
        createContestDetail({
          id: CONTEST_ID_15,
          title: 'Weekly Contest 15',
          status: 'upcoming',
          startTime: '2026-05-30T10:00:00.000Z',
          endTime: '2026-05-30T12:00:00.000Z',
        })
      )
    );

    mockedDelete.mockResolvedValueOnce(createApiResponse<null>(null));

    await expect(contestsService.leaveContest(CONTEST_ID_15)).resolves.toBeUndefined();
    expect(mockedGet).toHaveBeenCalledWith(`/contests/${CONTEST_ID_15}`, undefined);
    expect(mockedDelete).toHaveBeenCalledWith(`/contests/${CONTEST_ID_15}/register`, undefined);
  });

  it('propagates delete API errors in leaveContest', async () => {
    mockedGet.mockResolvedValueOnce(
      createApiResponse<ContestDetail>(
        createContestDetail({
          id: CONTEST_ID_15,
          title: 'Weekly Contest 15',
          status: 'upcoming',
        })
      )
    );

    const apiError = createApiError({
      status: 500,
      code: 'DELETE_FAILED',
      message: 'Failed to cancel registration',
    });

    mockedDelete.mockRejectedValueOnce(apiError);

    await expect(contestsService.leaveContest(CONTEST_ID_15)).rejects.toEqual(apiError);
    expect(mockedDelete).toHaveBeenCalledWith(`/contests/${CONTEST_ID_15}/register`, undefined);
  });

  it('throws early when leaveContest is called for a non-upcoming contest', async () => {
    mockedGet.mockResolvedValueOnce(
      createApiResponse<ContestDetail>(
        createContestDetail({
          id: CONTEST_ID_16,
          title: 'Weekly Contest 16',
          status: 'active',
        })
      )
    );

    await expect(contestsService.leaveContest(CONTEST_ID_16)).rejects.toEqual({
      status: 409,
      code: 'CONTEST_NOT_UPCOMING',
      message: 'Contest registration can only be cancelled for upcoming contests',
    });
    expect(mockedDelete).not.toHaveBeenCalled();
  });
});
