import { apiClient } from '../api/apiClient';

import type {
  Problem,
  ProblemDetail,
  ProblemFilters,
  ProblemListResponse,
  ProblemStats,
} from './problemsService.types';
import type { RequestConfig } from '../api/apiClient.types';

const MIN_PAGE_SIZE = 1;
const MAX_PAGE_SIZE = 100;

function isProblemListResponse(value: unknown): value is ProblemListResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    Array.isArray((value as { data?: unknown }).data) &&
    typeof (value as { meta?: unknown }).meta === 'object' &&
    (value as { meta?: unknown }).meta !== null
  );
}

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

async function getProblems(
  filters: ProblemFilters = {},
  config?: RequestConfig
): Promise<ProblemListResponse> {
  const query = buildQueryString(filters);

  const response = await apiClient.get<ProblemListResponse | Problem[]>(
    `/problems?${query}`,
    config
  );
  const raw: unknown = response;

  // Real API / ADR-003 envelope: `{ data: Problem[], meta: { page, pageSize, total, totalPages } }`
  if (isProblemListResponse(raw)) {
    return raw;
  }

  // Backward-compatible fallback for nested `{ data: { data: Problem[], meta } }` mocks
  if (isProblemListResponse(response?.data)) {
    return response.data;
  }

  const items = Array.isArray(response?.data) ? response.data : [];
  return {
    data: items,
    meta: {
      page: filters.page && filters.page > 0 ? filters.page : 1,
      pageSize: filters.pageSize && filters.pageSize > 0 ? filters.pageSize : 20,
      total: items.length,
      totalPages: items.length > 0 ? 1 : 0,
    },
  };
}

async function getProblemById(id: number, config?: RequestConfig): Promise<ProblemDetail> {
  const response = await apiClient.get<ProblemDetail>(`/problems/${id}`, config);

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
