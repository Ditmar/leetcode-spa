import { problemsService } from '../../../services/problems/problemsService';
import { userService } from '../../../services/user/userService';

import type { HomeData, HomePersonalStats, LastProblemSummary } from './home.types';
import type { RequestConfig } from '../../../services/api/apiClient.types';
import type { AuthUser } from '../../../services/auth/authService.types';
import type { ProblemStats } from '../../../services/problems/problemsService.types';

export interface HomeLoaderDependencies {
  getProblemStats: typeof problemsService.getStats;
  getProblems: typeof problemsService.getProblems;
  getUserStats: typeof userService.getStats;
}

export interface LoadHomeDataOptions {
  user?: AuthUser | null;
  authConfig?: RequestConfig;
  deps?: Partial<HomeLoaderDependencies>;
}

const PUBLIC_STATS_UNAVAILABLE_MESSAGE =
  'Platform statistics are temporarily unavailable. You can still browse problems and contests.';

const PERSONAL_STATS_UNAVAILABLE_MESSAGE =
  'Your personal progress could not be loaded right now. Please try again later.';

function isFiniteNonNegative(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function buildProblemHref(id: string | number): string {
  return `/problems/${encodeURIComponent(String(id))}`;
}

/**
 * Loads public platform stats for every visitor and personal progress + last problem
 * when a user is signed in. Never throws so an API outage cannot break the home page.
 */
export async function loadHomeData(options: LoadHomeDataOptions = {}): Promise<HomeData> {
  const { user = null, authConfig } = options;
  const deps: HomeLoaderDependencies = {
    getProblemStats: options.deps?.getProblemStats ?? problemsService.getStats,
    getProblems: options.deps?.getProblems ?? problemsService.getProblems,
    getUserStats: options.deps?.getUserStats ?? userService.getStats,
  };

  let problemStats: ProblemStats | null = null;
  let totalProblems: number | null = null;
  let problemsEndpointFailed = false;

  try {
    problemStats = await deps.getProblemStats(authConfig);
    if (isFiniteNonNegative(problemStats?.total)) {
      totalProblems = problemStats.total;
    }
  } catch {
    problemStats = null;
  }

  // Fallback to the paginated problems endpoint if `/problems/stats` is unavailable.
  if (totalProblems === null) {
    try {
      const listResponse = await deps.getProblems({ page: 1, pageSize: 1 }, authConfig);
      if (isFiniteNonNegative(listResponse?.meta?.total)) {
        totalProblems = listResponse.meta.total;
      }
    } catch {
      totalProblems = null;
      problemsEndpointFailed = true;
    }
  }

  const publicUnavailable = totalProblems === null;
  const publicStats = {
    totalProblems,
    unavailable: publicUnavailable,
    errorMessage: publicUnavailable ? PUBLIC_STATS_UNAVAILABLE_MESSAGE : null,
  };

  if (!user) {
    return {
      publicStats,
      personalStats: null,
      lastProblem: null,
    };
  }

  let solved: number | null = isFiniteNonNegative(problemStats?.solved)
    ? problemStats.solved
    : null;
  let attempted: number | null = isFiniteNonNegative(problemStats?.attempted)
    ? problemStats.attempted
    : null;
  let lastProblem: LastProblemSummary | null = null;

  try {
    const userStats = await deps.getUserStats(undefined, authConfig);

    if (solved === null && isFiniteNonNegative(userStats?.totalSolved)) {
      solved = userStats.totalSolved;
    }

    const latestSubmission = Array.isArray(userStats?.recentSubmissions)
      ? userStats.recentSubmissions[0]
      : undefined;

    if (latestSubmission?.problemId && latestSubmission?.problemTitle) {
      lastProblem = {
        id: String(latestSubmission.problemId),
        title: latestSubmission.problemTitle,
        status: latestSubmission.status,
        href: buildProblemHref(latestSubmission.problemId),
      };
    }
  } catch {
    // User stats (API-032) are optional on the home page; fall back to problem filters below.
  }

  if (!problemsEndpointFailed && (attempted === null || (lastProblem === null && attempted > 0))) {
    try {
      const attemptedProblems = await deps.getProblems(
        { status: 'attempted', page: 1, pageSize: 1 },
        authConfig
      );

      if (attempted === null && isFiniteNonNegative(attemptedProblems?.meta?.total)) {
        attempted = attemptedProblems.meta.total;
      }

      const latestAttempted = attemptedProblems?.data?.[0];
      if (lastProblem === null && latestAttempted?.id != null && latestAttempted?.title) {
        lastProblem = {
          id: String(latestAttempted.id),
          title: latestAttempted.title,
          status: latestAttempted.status ?? 'attempted',
          href: buildProblemHref(latestAttempted.id),
        };
      }
    } catch {
      problemsEndpointFailed = true;
    }
  }

  if (!problemsEndpointFailed && (solved === null || (lastProblem === null && solved > 0))) {
    try {
      const solvedProblems = await deps.getProblems(
        { status: 'solved', page: 1, pageSize: 1 },
        authConfig
      );

      if (solved === null && isFiniteNonNegative(solvedProblems?.meta?.total)) {
        solved = solvedProblems.meta.total;
      }

      const latestSolved = solvedProblems?.data?.[0];
      if (lastProblem === null && latestSolved?.id != null && latestSolved?.title) {
        lastProblem = {
          id: String(latestSolved.id),
          title: latestSolved.title,
          status: latestSolved.status ?? 'solved',
          href: buildProblemHref(latestSolved.id),
        };
      }
    } catch {
      // Keep partial stats if the solved filter fails.
    }
  }

  const personalUnavailable = solved === null && attempted === null;
  const personalStats: HomePersonalStats = {
    solved,
    attempted,
    unavailable: personalUnavailable,
    errorMessage: personalUnavailable ? PERSONAL_STATS_UNAVAILABLE_MESSAGE : null,
  };

  return {
    publicStats,
    personalStats,
    lastProblem,
  };
}
