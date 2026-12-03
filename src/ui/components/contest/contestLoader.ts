import { isApiError } from '../../../services/api/apiClient';
import { contestsService } from '../../../services/contests/contestsService';
import { problemsService } from '../../../services/problems/problemsService';

import type { RequestConfig } from '../../../services/api/apiClient.types';
import type {
  ContestDetail,
  ContestListResponse,
  ContestStatus,
  LeaderboardResponse,
} from '../../../services/contests/contestsService.types';
import type { ProblemDetail } from '../../../services/problems/problemsService.types';

export const CONTESTS_PAGE_SIZE = 10;

export type ContestListPageResult =
  | {
      kind: 'ok';
      status: 200;
      response: ContestListResponse;
      statusFilter: ContestStatus;
      page: number;
    }
  | {
      kind: 'error';
      status: 503;
    };

export type ContestDetailPageResult =
  | {
      kind: 'ok';
      status: 200;
      contest: ContestDetail;
      leaderboard: LeaderboardResponse | null;
      leaderboardError: boolean;
    }
  | {
      kind: 'not-found';
      status: 404;
    }
  | {
      kind: 'error';
      status: 503;
    };

export type ContestProblemPageResult =
  | {
      kind: 'ok';
      status: 200;
      contest: ContestDetail;
      problem: ProblemDetail;
    }
  | {
      kind: 'locked';
      status: 200;
      contest: ContestDetail;
    }
  | {
      kind: 'not-found';
      status: 404;
    }
  | {
      kind: 'error';
      status: 503;
    };

function parsePositiveId(raw: string | undefined): number | null {
  const trimmed = raw?.trim();
  const parsed = Number(trimmed);
  if (!trimmed || !Number.isInteger(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
}

/**
 * Loads paginated contests filtered by status during SSR.
 */
export async function loadContestListPage(
  statusFilter: ContestStatus = 'active',
  page = 1,
  authConfig?: RequestConfig
): Promise<ContestListPageResult> {
  try {
    const response = await contestsService.getContests(
      { status: statusFilter, page, pageSize: CONTESTS_PAGE_SIZE },
      { config: authConfig }
    );
    return {
      kind: 'ok',
      status: 200,
      response,
      statusFilter,
      page,
    };
  } catch {
    return { kind: 'error', status: 503 };
  }
}

/**
 * Loads `/contest/[id]` detail and initial leaderboard page with 404/503 differentiation.
 */
export async function loadContestDetailPage(
  rawId: string | undefined,
  leaderboardPage = 1,
  authConfig?: RequestConfig
): Promise<ContestDetailPageResult> {
  const contestId = parsePositiveId(rawId);
  if (!contestId) {
    return { kind: 'not-found', status: 404 };
  }

  const [contestResult, leaderboardResult] = await Promise.allSettled([
    contestsService.getContestById(contestId, { config: authConfig }),
    contestsService.getLeaderboard(contestId, leaderboardPage, { config: authConfig }),
  ]);

  if (contestResult.status === 'rejected') {
    if (isApiError(contestResult.reason) && contestResult.reason.status === 404) {
      return { kind: 'not-found', status: 404 };
    }
    return { kind: 'error', status: 503 };
  }

  const contest = contestResult.value;
  if (!contest || !contest.id) {
    return { kind: 'not-found', status: 404 };
  }

  return {
    kind: 'ok',
    status: 200,
    contest,
    leaderboard: leaderboardResult.status === 'fulfilled' ? leaderboardResult.value : null,
    leaderboardError: leaderboardResult.status === 'rejected',
  };
}

/**
 * Loads a problem within an active or past contest, preventing access to upcoming contest problems.
 */
export async function loadContestProblemPage(
  rawContestId: string | undefined,
  rawProblemId: string | undefined,
  authConfig?: RequestConfig
): Promise<ContestProblemPageResult> {
  const contestId = parsePositiveId(rawContestId);
  const problemId = parsePositiveId(rawProblemId);

  if (!contestId || !problemId) {
    return { kind: 'not-found', status: 404 };
  }

  let contest: ContestDetail;
  try {
    contest = await contestsService.getContestById(contestId, { config: authConfig });
  } catch (err) {
    if (isApiError(err) && err.status === 404) {
      return { kind: 'not-found', status: 404 };
    }
    return { kind: 'error', status: 503 };
  }

  if (!contest || !contest.id) {
    return { kind: 'not-found', status: 404 };
  }

  if (contest.status === 'upcoming') {
    return { kind: 'locked', status: 200, contest };
  }

  if (!contest.problems.some((item) => item.id === problemId)) {
    return { kind: 'not-found', status: 404 };
  }

  try {
    const problem = await problemsService.getProblemById(problemId, authConfig);
    if (!problem || !problem.id) {
      return { kind: 'not-found', status: 404 };
    }
    return { kind: 'ok', status: 200, contest, problem };
  } catch (err) {
    if (isApiError(err) && err.status === 404) {
      return { kind: 'not-found', status: 404 };
    }
    return { kind: 'error', status: 503 };
  }
}
