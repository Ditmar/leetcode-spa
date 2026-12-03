import { isApiError } from '../../../services/api/apiClient';
import { submissionsService } from '../../../services/submissions/submissionsService';

import type { RequestConfig } from '../../../services/api/apiClient.types';
import type {
  Submission,
  SubmissionFilters,
  SubmissionListResponse,
} from '../../../services/submissions/submissionsService.types';

export type SubmissionsHistoryPageResult =
  | {
      kind: 'ok';
      status: 200;
      response: SubmissionListResponse;
      filters: SubmissionFilters;
    }
  | {
      kind: 'unauthenticated';
      status: 200;
      filters: SubmissionFilters;
    }
  | {
      kind: 'error';
      status: 503;
      filters: SubmissionFilters;
    };

export type SubmissionDetailPageResult =
  | {
      kind: 'ok';
      status: 200;
      submission: Submission;
    }
  | {
      kind: 'unauthenticated';
      status: 200;
    }
  | {
      kind: 'not-found';
      status: 404;
    }
  | {
      kind: 'error';
      status: 503;
    };

function getHttpStatus(error: unknown): number | null {
  if (isApiError(error)) return error.status;
  if (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    typeof (error as { status: unknown }).status === 'number'
  ) {
    return (error as { status: number }).status;
  }
  return null;
}

/**
 * Loads the signed-in user's paginated submissions history during SSR.
 */
export async function loadSubmissionsHistoryPage(
  filters: SubmissionFilters,
  authConfig?: RequestConfig
): Promise<SubmissionsHistoryPageResult> {
  if (!authConfig) {
    return { kind: 'unauthenticated', status: 200, filters };
  }

  try {
    const response = await submissionsService.getHistory(filters, authConfig);
    return { kind: 'ok', status: 200, response, filters };
  } catch (err) {
    if (getHttpStatus(err) === 401) {
      return { kind: 'unauthenticated', status: 200, filters };
    }
    return { kind: 'error', status: 503, filters };
  }
}

/**
 * Loads `/submissions/[id]` detail during SSR with 401/404/503 handling.
 */
export async function loadSubmissionDetailPage(
  rawId: string | undefined,
  authConfig?: RequestConfig
): Promise<SubmissionDetailPageResult> {
  const id = rawId?.trim();
  if (!id) {
    return { kind: 'not-found', status: 404 };
  }

  if (!authConfig) {
    return { kind: 'unauthenticated', status: 200 };
  }

  try {
    const submission = await submissionsService.getById(id, authConfig);
    if (!submission || !submission.id) {
      return { kind: 'not-found', status: 404 };
    }
    return { kind: 'ok', status: 200, submission };
  } catch (err) {
    const status = getHttpStatus(err);
    if (status === 401) {
      return { kind: 'unauthenticated', status: 200 };
    }
    if (status === 404) {
      return { kind: 'not-found', status: 404 };
    }
    return { kind: 'error', status: 503 };
  }
}
