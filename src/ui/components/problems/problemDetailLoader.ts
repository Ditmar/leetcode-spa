import { isApiError } from '../../../services/api/apiClient';
import { problemsService } from '../../../services/problems/problemsService';

import type { ProblemDetail, RequestConfig, UUID } from '../../../types';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(value: string | undefined): value is UUID {
  return typeof value === 'string' && UUID_REGEX.test(value);
}

export type ProblemDetailPageResult =
  | {
      kind: 'ok';
      status: 200;
      problem: ProblemDetail;
      prevProblemId?: UUID;
      nextProblemId?: UUID;
    }
  | {
      kind: 'not-found';
      status: 404;
      problemId: UUID | null;
    }
  | {
      kind: 'error';
      status: 503;
      problemId: UUID;
    };

const MAX_NEIGHBOR_PAGES = 5;
const NEIGHBOR_PAGE_SIZE = 100;

/**
 * Resolves the previous and next problem UUIDs from the API problems list so that
 * gaps or list boundaries never produce broken navigation links.
 */
async function resolveProblemNeighbors(
  problemId: UUID,
  authConfig?: RequestConfig
): Promise<{ prevProblemId?: UUID; nextProblemId?: UUID }> {
  let prevFromPreviousPage: UUID | undefined;

  try {
    for (let page = 1; page <= MAX_NEIGHBOR_PAGES; page++) {
      const response = await problemsService.getProblems(
        { page, pageSize: NEIGHBOR_PAGE_SIZE },
        authConfig
      );
      const items = response?.data ?? [];
      const index = items.findIndex((item) => item.id === problemId);

      if (index !== -1) {
        const prevProblemId = index > 0 ? items[index - 1].id : prevFromPreviousPage;
        let nextProblemId: UUID | undefined =
          index < items.length - 1 ? items[index + 1].id : undefined;

        if (
          nextProblemId === undefined &&
          response.meta &&
          page < response.meta.totalPages &&
          page < MAX_NEIGHBOR_PAGES
        ) {
          const nextPage = await problemsService.getProblems(
            { page: page + 1, pageSize: NEIGHBOR_PAGE_SIZE },
            authConfig
          );
          nextProblemId = nextPage?.data?.[0]?.id;
        }

        return { prevProblemId, nextProblemId };
      }

      if (!response?.meta || page >= response.meta.totalPages || items.length === 0) {
        break;
      }

      prevFromPreviousPage = items[items.length - 1].id;
    }
  } catch {
    // Neighbor lookup is non-critical; omit links rather than guessing
  }

  return {};
}

/**
 * Loads problem detail page data with distinct handling for 404 (missing or invalid UUID)
 * vs 503 (upstream API/network failure), plus verified prev/next problem UUIDs.
 */
export async function loadProblemDetailPage(
  idParam: string | undefined,
  authConfig?: RequestConfig
): Promise<ProblemDetailPageResult> {
  if (!isValidUuid(idParam)) {
    return { kind: 'not-found', status: 404, problemId: null };
  }

  let problem: ProblemDetail;
  try {
    problem = await problemsService.getProblemById(idParam, authConfig);
  } catch (err) {
    if (isApiError(err) && err.status === 404) {
      return { kind: 'not-found', status: 404, problemId: idParam };
    }
    return { kind: 'error', status: 503, problemId: idParam };
  }

  if (!problem || !problem.id) {
    return { kind: 'not-found', status: 404, problemId: idParam };
  }

  const { prevProblemId, nextProblemId } = await resolveProblemNeighbors(idParam, authConfig);

  return {
    kind: 'ok',
    status: 200,
    problem,
    prevProblemId,
    nextProblemId,
  };
}
