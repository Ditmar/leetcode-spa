import { isApiError } from '../../../services/api/apiClient';
import { problemsService } from '../../../services/problems/problemsService';

import type { RequestConfig } from '../../../services/api/apiClient.types';
import type { ProblemDetail, ProblemId } from '../../../services/problems/problemsService.types';

export type ProblemDetailPageResult =
  | {
      kind: 'ok';
      status: 200;
      problem: ProblemDetail;
      prevProblemId?: ProblemId;
      nextProblemId?: ProblemId;
    }
  | {
      kind: 'not-found';
      status: 404;
      problemId: ProblemId | null;
    }
  | {
      kind: 'error';
      status: 503;
      problemId: ProblemId;
    };

const MAX_NEIGHBOR_PAGES = 5;
const NEIGHBOR_PAGE_SIZE = 100;

/**
 * Resolves the previous and next problem IDs from the API problems list so that
 * ID gaps or list boundaries never produce broken `id ± 1` links.
 */
async function resolveProblemNeighbors(
  problemId: ProblemId,
  authConfig?: RequestConfig
): Promise<{ prevProblemId?: ProblemId; nextProblemId?: ProblemId }> {
  let prevFromPreviousPage: ProblemId | undefined;

  try {
    for (let page = 1; page <= MAX_NEIGHBOR_PAGES; page++) {
      const response = await problemsService.getProblems(
        { page, pageSize: NEIGHBOR_PAGE_SIZE },
        authConfig
      );
      const items = response?.data ?? [];
      const index = items.findIndex((item) => String(item.id) === String(problemId));

      if (index !== -1) {
        const prevProblemId = index > 0 ? items[index - 1].id : prevFromPreviousPage;
        let nextProblemId: ProblemId | undefined =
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
    // Neighbor lookup is non-critical; omit links rather than guessing id ± 1
  }

  return {};
}

/**
 * Loads problem detail page data with distinct handling for 404 (missing or invalid ID)
 * vs 503 (upstream API/network failure), plus verified prev/next problem IDs.
 */
export async function loadProblemDetailPage(
  idParam: string | undefined,
  authConfig?: RequestConfig
): Promise<ProblemDetailPageResult> {
  const numericId = Number(idParam);
  const isNumericId = Number.isSafeInteger(numericId) && numericId > 0;
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    idParam ?? ''
  );
  if (!idParam || (!isNumericId && !isUuid)) {
    return { kind: 'not-found', status: 404, problemId: null };
  }
  const problemId: ProblemId = isNumericId ? numericId : idParam;

  let problem: ProblemDetail;
  try {
    problem = await problemsService.getProblemById(problemId, authConfig);
  } catch (err) {
    if (isApiError(err) && err.status === 404) {
      return { kind: 'not-found', status: 404, problemId };
    }
    // eslint-disable-next-line no-console
    console.error('[problem-detail] failed to load problem', err);
    return { kind: 'error', status: 503, problemId };
  }

  if (!problem || !problem.id) {
    return { kind: 'not-found', status: 404, problemId };
  }

  const { prevProblemId, nextProblemId } = await resolveProblemNeighbors(problemId, authConfig);

  return {
    kind: 'ok',
    status: 200,
    problem,
    prevProblemId,
    nextProblemId,
  };
}
