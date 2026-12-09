import { z } from 'zod';

import { apiClient } from '../api/apiClient';

import type {
  ProblemDetail,
  ProblemFilters,
  ProblemListResponse,
  ProblemStats,
} from './problemsService.types';
import type { RequestConfig } from '../api/apiClient.types';

const summarySchema = z.object({
  id: z.string().uuid(),
  number: z.number().int().positive(),
  slug: z.string(),
  title: z.string(),
  difficulty: z.preprocess(
    (value) => (typeof value === 'string' ? value.toLowerCase() : value),
    z.enum(['easy', 'medium', 'hard'])
  ),
  tags: z.array(z.string()),
  acceptanceRate: z.number().min(0).max(100),
  status: z.enum(['solved', 'attempted', 'unsolved']),
});
const paginationSchema = z.object({
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
});
const detailSchema = summarySchema.extend({
  description: z.string(),
  constraints: z.array(z.string()),
  functionName: z.string().nullable(),
  examples: z.array(
    z.object({ input: z.unknown(), explanation: z.string().nullable(), order: z.number() })
  ),
  starterCodes: z.array(z.object({ language: z.string(), code: z.string() })),
});
function presentProblem(value: z.infer<typeof summarySchema>) {
  return {
    ...value,
    difficulty: ({ easy: 'Easy', medium: 'Medium', hard: 'Hard' } as const)[value.difficulty],
  };
}

const MIN_PAGE_SIZE = 1;
const MAX_PAGE_SIZE = 100;

function buildQueryString(filters: ProblemFilters = {}): string {
  const params = new URLSearchParams();

  if (filters.search) {
    params.set('search', filters.search);
  }

  if (filters.difficulty) {
    params.set('difficulty', filters.difficulty.toLowerCase());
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

  const response = await apiClient.get<unknown>(`/problems?${query}`, config);

  const parsed = z
    .object({ data: z.array(summarySchema), meta: paginationSchema })
    .safeParse(response);
  if (!parsed.success) {
    throw Object.assign(new Error('The API returned an unexpected response for /problems'), {
      status: 502,
      code: 'INVALID_RESPONSE',
    });
  }
  return { data: parsed.data.data.map(presentProblem), meta: parsed.data.meta };
}
async function getProblemById(id: string, config?: RequestConfig): Promise<ProblemDetail> {
  const validId = z.string().uuid().parse(id);
  const response = await apiClient.get<unknown>(`/problems/${validId}`, config);
  const data = detailSchema.parse(response.data);
  return {
    ...presentProblem(data),
    description: data.description,
    constraints: data.constraints,
    functionName: data.functionName,
    starterCodes: data.starterCodes,
    acceptance: data.acceptanceRate,
    examples: data.examples.map((example) => ({
      input: JSON.stringify(example.input),
      explanation: example.explanation ?? undefined,
    })),
  };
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
  const raw = response as unknown as ProblemStats;
  const stats = response?.data ?? raw;
  return { ...stats, solved: stats.solved ?? 0, attempted: stats.attempted ?? 0 };
}

export const problemsService = {
  getProblems,
  getProblemById,
  getTags,
  getStats,
};
