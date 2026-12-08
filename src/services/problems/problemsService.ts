import { apiClient } from '../api/apiClient';

import type {
  Problem,
  ProblemDetail,
  ProblemDifficulty,
  ProblemFilters,
  ProblemListResponse,
  ProblemStats,
} from './problemsService.types';
import type { ApiError, RequestConfig } from '../api/apiClient.types';

const MIN_PAGE_SIZE = 1;
const MAX_PAGE_SIZE = 100;

function isProblemStats(value: unknown): value is ProblemStats {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { total?: unknown }).total === 'number'
  );
}

function buildQueryString(filters: ProblemFilters = {}): string {
  const params = new URLSearchParams();

  if (filters.search) {
    params.set('search', filters.search);
  }

  if (filters.difficulty) {
    params.set('difficulty', filters.difficulty);
  }

  if (filters.status) {
    params.set('status', filters.status);
  }

  if (filters.tag) {
    params.set('tag', filters.tag);
  }

  const page = typeof filters.page === 'number' && !Number.isNaN(filters.page) ? filters.page : 1;

  const pageSize =
    typeof filters.pageSize === 'number' && !Number.isNaN(filters.pageSize) ? filters.pageSize : 20;

  params.set('page', String(Math.max(1, page)));

  params.set('pageSize', String(Math.min(MAX_PAGE_SIZE, Math.max(MIN_PAGE_SIZE, pageSize))));

  return params.toString();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function invalidResponse(path: string): ApiError {
  return {
    status: 502,
    code: 'INVALID_RESPONSE',
    message: `The API returned an unexpected response for ${path}`,
  };
}

const DIFFICULTY_LABELS: Record<string, ProblemDifficulty> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

/** The API sends `EASY` (and lowercase after API-042); the UI uses `Easy`. */
function toProblem(item: unknown): Problem {
  if (!isRecord(item)) {
    throw invalidResponse('/problems');
  }
  const difficulty = DIFFICULTY_LABELS[String(item.difficulty).toLowerCase()];

  return {
    ...(item as unknown as Problem),
    ...(difficulty ? { difficulty } : {}),
    tags: Array.isArray(item.tags) ? item.tags.map(String) : [],
  };
}

/**
 * The list endpoint answers with the ADR-003 envelope `{ data: [...], meta }`, and
 * `apiClient` returns that whole body. Check the shape here, so a wrong body becomes
 * an `ApiError` (error state in the page) instead of a crash.
 */
function toProblemListResponse(body: unknown): ProblemListResponse {
  if (!isRecord(body) || !Array.isArray(body.data) || !isRecord(body.meta)) {
    throw invalidResponse('/problems');
  }

  const { page, pageSize, total, totalPages } = body.meta;
  const numbers = [page, pageSize, total, totalPages];
  if (!numbers.every((value) => typeof value === 'number' && Number.isFinite(value))) {
    throw invalidResponse('/problems');
  }

  return {
    data: body.data.map(toProblem),
    meta: {
      page: page as number,
      pageSize: pageSize as number,
      total: total as number,
      totalPages: totalPages as number,
    },
  };
}

async function getProblems(
  filters: ProblemFilters = {},
  config?: RequestConfig
): Promise<ProblemListResponse> {
  const query = buildQueryString(filters);

  const body: unknown = await apiClient.get<Problem[]>(`/problems?${query}`, config);

  return toProblemListResponse(body);
}

async function getProblemById(id: string | number, config?: RequestConfig): Promise<ProblemDetail> {
  const response = await apiClient.get<ProblemDetail>(
    `/problems/${encodeURIComponent(String(id))}`,
    config
  );

  return response.data;
}

async function getTags(config?: RequestConfig): Promise<string[]> {
  const response = await apiClient.get<string[]>('/problems/tags', config);

  if (!Array.isArray(response.data)) {
    throw new Error('Invalid tags response');
  }

  return [...new Set(response.data)].sort((a, b) => a.localeCompare(b));
}

/**
 * `config`: server-side only, e.g. `getServerAuthConfig(Astro.cookies)`. The API reads
 * `Authorization`, not cookies, so a raw cookie string is no longer accepted (SPA-003).
 */
async function getStats(config?: RequestConfig): Promise<ProblemStats> {
  const response = await apiClient.get<ProblemStats>('/problems/stats', config);
  const raw: unknown = response;

  // ADR-003 envelope: `{ data: { total, solved, attempted } }`
  if (isProblemStats(response?.data)) {
    return response.data;
  }

  // Direct API response (`api-leetcode`): `{ total, solved, attempted, unsolved }`
  if (isProblemStats(raw)) {
    return raw;
  }

  return response.data;
}

export const problemsService = {
  getProblems,
  getProblemById,
  getTags,
  getStats,
};
