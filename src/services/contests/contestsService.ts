import { mapPaginatedResponse } from '../../utils/mappers';
import { apiClient } from '../api/apiClient';

import type { ContestRequestOptions } from './contestsService.types';
import type {
  ApiError,
  Contest,
  ContestDetail,
  ContestFilters,
  ContestListResponse,
  LeaderboardEntry,
  LeaderboardResponse,
  RequestConfig,
  UUID,
} from '../../types';

type QueryParams = Record<string, string | number | undefined>;

function buildQueryString(params: QueryParams): string {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) {
      searchParams.set(key, String(value));
    }
  });

  const query = searchParams.toString();

  return query ? `?${query}` : '';
}

function buildRequestConfig(options?: ContestRequestOptions): RequestConfig | undefined {
  return options?.config;
}

function createApiError(
  status: number,
  code: string,
  message: string,
  details?: unknown
): ApiError {
  return {
    status,
    code,
    message,
    ...(details !== undefined ? { details } : {}),
  };
}

function isContestServiceApiError(error: unknown): error is ApiError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    'code' in error &&
    'message' in error
  );
}

function normalizeContestStatusCheckError(error: unknown): ApiError {
  if (isContestServiceApiError(error)) {
    return error;
  }

  return createApiError(
    500,
    'CONTEST_STATUS_CHECK_FAILED',
    'Failed to validate contest status',
    error
  );
}

async function fetchContestById(id: UUID, options?: ContestRequestOptions): Promise<ContestDetail> {
  const response = await apiClient.get<ContestDetail>(
    `/contests/${id}`,
    buildRequestConfig(options)
  );

  return response.data;
}

async function ensureUpcomingContest(
  contestId: UUID,
  error: ApiError,
  options?: ContestRequestOptions
): Promise<ContestDetail> {
  try {
    const contest = await fetchContestById(contestId, options);

    if (contest.status !== 'upcoming') {
      throw error;
    }

    return contest;
  } catch (caughtError) {
    throw normalizeContestStatusCheckError(caughtError);
  }
}

export const contestsService = {
  async getContests(
    filters?: ContestFilters,
    options?: ContestRequestOptions
  ): Promise<ContestListResponse> {
    const query = buildQueryString({
      status: filters?.status,
      page: filters?.page,
      pageSize: filters?.pageSize,
    });

    const response = await apiClient.get<Contest[] | ContestListResponse>(
      `/contests${query}`,
      buildRequestConfig(options)
    );

    return mapPaginatedResponse(response, filters?.page ?? 1, filters?.pageSize ?? 20);
  },

  async getContestById(id: UUID, options?: ContestRequestOptions): Promise<ContestDetail> {
    return fetchContestById(id, options);
  },

  async getLeaderboard(
    contestId: UUID,
    page = 1,
    options?: ContestRequestOptions
  ): Promise<LeaderboardResponse> {
    const query = buildQueryString({ page });

    const response = await apiClient.get<LeaderboardEntry[] | LeaderboardResponse>(
      `/contests/${contestId}/leaderboard${query}`,
      buildRequestConfig(options)
    );

    return mapPaginatedResponse(response, page, 20);
  },

  async joinContest(contestId: UUID, options?: ContestRequestOptions): Promise<void> {
    await ensureUpcomingContest(
      contestId,
      createApiError(409, 'CONTEST_CLOSED', 'Contest is not open for registration'),
      options
    );

    await apiClient.post<null>(
      `/contests/${contestId}/register`,
      null,
      buildRequestConfig(options)
    );
  },

  async leaveContest(contestId: UUID, options?: ContestRequestOptions): Promise<void> {
    await ensureUpcomingContest(
      contestId,
      createApiError(
        409,
        'CONTEST_NOT_UPCOMING',
        'Contest registration can only be cancelled for upcoming contests'
      ),
      options
    );

    await apiClient.delete<null>(`/contests/${contestId}/register`, buildRequestConfig(options));
  },
};
