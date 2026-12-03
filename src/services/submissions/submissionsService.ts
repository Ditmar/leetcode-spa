import { mapPaginatedResponse } from '../../utils/mappers';
import { apiClient } from '../api/apiClient';

import {
  ALLOWED_LANGUAGES,
  ExecutionStatus,
  MAX_CODE_SIZE_BYTES,
  MAX_POLL_ATTEMPTS,
  MAX_POLLING_INTERVAL_MS,
  POLLING_BACKOFF_STEP_MS,
  POLLING_INTERVAL_MS,
  type AllowedLanguage,
} from './submissionsService.constants';
import { SubmissionServiceError } from './submissionsService.errors';

import type {
  ExecutionResult,
  QueuedSubmissionResponse,
  RunPayload,
  Submission,
  SubmissionFilters,
  SubmissionListResponse,
  SubmissionProgressStatus,
  SubmitPayload,
} from '../../types';

function isApiErrorLike(
  error: unknown
): error is { status: number; code?: string; message?: string } {
  return (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    typeof (error as { status: unknown }).status === 'number'
  );
}

function handleSubmissionError(error: unknown): never {
  if (error instanceof SubmissionServiceError) {
    throw error;
  }

  if (
    (error instanceof DOMException && error.name === 'AbortError') ||
    (typeof error === 'object' &&
      error !== null &&
      'name' in error &&
      (error as { name: unknown }).name === 'AbortError') ||
    (typeof error === 'object' &&
      error !== null &&
      'status' in error &&
      (error as { status: unknown }).status === 0) ||
    (typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error as { code: unknown }).code === 'ABORTED')
  ) {
    const message =
      typeof error === 'object' &&
      error !== null &&
      'message' in error &&
      typeof (error as { message: unknown }).message === 'string'
        ? (error as { message: string }).message
        : 'Request was aborted';

    throw new SubmissionServiceError(0, 'ABORTED', message);
  }

  if (isApiErrorLike(error)) {
    throw new SubmissionServiceError(
      error.status,
      error.code || 'SUBMISSION_ERROR',
      error.message || 'Submission service error'
    );
  }

  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = (
      error as {
        response?: {
          status?: number;
          data?: {
            code?: string;
            message?: string;
          };
        };
      }
    ).response;

    throw new SubmissionServiceError(
      response?.status ?? 500,
      response?.data?.code ?? 'SUBMISSION_ERROR',
      response?.data?.message ?? 'Unexpected submission service error'
    );
  }

  if (error instanceof Error) {
    throw new SubmissionServiceError(500, 'UNKNOWN_ERROR', error.message);
  }

  throw new SubmissionServiceError(500, 'UNKNOWN_ERROR', 'An unexpected error occurred');
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new SubmissionServiceError(0, 'ABORTED', 'Request was aborted'));
      return;
    }

    const timer = setTimeout(() => {
      if (signal) {
        signal.removeEventListener('abort', onAbort);
      }
      resolve();
    }, ms);

    const onAbort = () => {
      clearTimeout(timer);
      reject(new SubmissionServiceError(0, 'ABORTED', 'Request was aborted'));
    };

    if (signal) {
      signal.addEventListener('abort', onAbort, { once: true });
    }
  });
}

function validateLanguage(language: string): asserts language is AllowedLanguage {
  if (!ALLOWED_LANGUAGES.includes(language as AllowedLanguage)) {
    throw new SubmissionServiceError(400, 'INVALID_LANGUAGE', `Unsupported language: ${language}`);
  }
}

function sanitizeCode(code: string): string {
  if (typeof code !== 'string' || code.trim().length === 0) {
    throw new SubmissionServiceError(400, 'EMPTY_CODE', 'Code cannot be empty');
  }

  const size = new TextEncoder().encode(code).length;

  if (size > MAX_CODE_SIZE_BYTES) {
    throw new SubmissionServiceError(
      400,
      'CODE_TOO_LARGE',
      'Code exceeds maximum allowed size of 64 KB'
    );
  }

  return code;
}

function isQueuedResponse(data: unknown): data is QueuedSubmissionResponse {
  if (!data || typeof data !== 'object') {
    return false;
  }
  return 'submissionId' in data && 'status' in data;
}

function submissionToExecutionResult(submission: Submission): ExecutionResult {
  return {
    status: submission.status,
    runtime: submission.runtime,
    memory: submission.memory,
    testResults: submission.testResults,
    stderr: submission.stderr,
    stdout: submission.stdout,
  };
}

async function pollSubmission(
  submissionId: string,
  signal?: AbortSignal,
  onProgress?: (status: SubmissionProgressStatus) => void
): Promise<Submission> {
  for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt += 1) {
    if (signal?.aborted) {
      throw new SubmissionServiceError(0, 'ABORTED', 'Request was aborted');
    }

    const response = await apiClient.get<Submission>(`/submissions/${submissionId}`, { signal });
    const submission = response.data;
    if (
      submission.status === ExecutionStatus.PENDING ||
      submission.status === ExecutionStatus.RUNNING
    ) {
      onProgress?.(submission.status);
    }

    const isFinished =
      submission.status !== ExecutionStatus.PENDING &&
      submission.status !== ExecutionStatus.RUNNING;

    if (isFinished) {
      return submission;
    }

    if (attempt < MAX_POLL_ATTEMPTS - 1) {
      const delay = Math.min(
        POLLING_INTERVAL_MS + attempt * POLLING_BACKOFF_STEP_MS,
        MAX_POLLING_INTERVAL_MS
      );
      await sleep(delay, signal);
    }
  }

  throw new SubmissionServiceError(408, 'EXECUTION_TIMEOUT', 'Execution polling timeout exceeded');
}

function buildQueryParams(filters?: SubmissionFilters): string {
  if (!filters) {
    return '';
  }
  const params = new URLSearchParams();
  if (filters.page !== undefined) {
    params.set('page', String(filters.page));
  }
  if (filters.pageSize !== undefined) {
    params.set('pageSize', String(filters.pageSize));
  }
  if (filters.problemId !== undefined) {
    params.set('problemId', filters.problemId);
  }
  if (filters.language !== undefined) {
    params.set('language', filters.language);
  }
  if (filters.status !== undefined) {
    params.set('status', filters.status);
  }
  const query = params.toString();
  return query ? `?${query}` : '';
}

export const submissionsService = {
  async run(
    payload: RunPayload,
    signal?: AbortSignal,
    onProgress?: (status: SubmissionProgressStatus) => void
  ): Promise<ExecutionResult> {
    try {
      validateLanguage(payload.language);

      const sanitizedCode = sanitizeCode(payload.code);
      const sanitizedPayload: RunPayload = {
        ...payload,
        code: sanitizedCode,
      };

      const response = await apiClient.post<ExecutionResult | QueuedSubmissionResponse>(
        '/submissions/run',
        sanitizedPayload,
        { signal }
      );

      const data = response.data;

      if (isQueuedResponse(data)) {
        onProgress?.(data.status);
        const submission = await pollSubmission(data.submissionId, signal, onProgress);
        return submissionToExecutionResult(submission);
      }

      return data;
    } catch (error) {
      return handleSubmissionError(error);
    }
  },

  async submit(
    payload: SubmitPayload,
    signal?: AbortSignal,
    onProgress?: (status: SubmissionProgressStatus) => void
  ): Promise<Submission> {
    try {
      validateLanguage(payload.language);

      const sanitizedCode = sanitizeCode(payload.code);
      const sanitizedPayload: SubmitPayload = {
        ...payload,
        code: sanitizedCode,
      };

      const response = await apiClient.post<Submission | QueuedSubmissionResponse>(
        '/submissions',
        sanitizedPayload,
        { signal }
      );

      const data = response.data;

      if (isQueuedResponse(data)) {
        onProgress?.(data.status);
        return await pollSubmission(data.submissionId, signal, onProgress);
      }

      return data;
    } catch (error) {
      return handleSubmissionError(error);
    }
  },

  async getHistory(
    filters?: SubmissionFilters,
    signal?: AbortSignal
  ): Promise<SubmissionListResponse> {
    try {
      const query = buildQueryParams(filters);

      const response = await apiClient.get<Submission[] | SubmissionListResponse>(
        `/submissions${query}`,
        {
          signal,
        }
      );

      return mapPaginatedResponse(response, filters?.page ?? 1, filters?.pageSize ?? 20);
    } catch (error) {
      return handleSubmissionError(error);
    }
  },

  async getById(id: string, signal?: AbortSignal): Promise<Submission> {
    try {
      const response = await apiClient.get<Submission>(`/submissions/${id}`, { signal });

      return response.data;
    } catch (error) {
      return handleSubmissionError(error);
    }
  },
};
