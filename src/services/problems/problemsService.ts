import { apiClient } from '../api/apiClient';

import type {
  Problem,
  ProblemDetail,
  ProblemFilters,
  ProblemId,
  ProblemListResponse,
  ProblemDifficulty,
  ProblemExample,
  ProblemStats,
} from './problemsService.types';
import type { RequestConfig } from '../api/apiClient.types';

const MIN_PAGE_SIZE = 1;
const MAX_PAGE_SIZE = 100;

type ApiProblem = Record<string, unknown>;

function isRecord(value: unknown): value is ApiProblem {
  return typeof value === 'object' && value !== null;
}

function normalizeDifficulty(value: unknown): ProblemDifficulty {
  if (typeof value !== 'string') {
    throw new Error('Invalid problem difficulty');
  }

  const difficulty = value.toLowerCase();
  if (difficulty === 'easy') return 'Easy';
  if (difficulty === 'medium') return 'Medium';
  if (difficulty === 'hard') return 'Hard';
  throw new Error(`Unsupported problem difficulty: ${value}`);
}

function normalizeExamples(value: unknown): ProblemExample[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((example): ProblemExample[] => {
    if (typeof example === 'string') return [example];
    if (!isRecord(example)) return [];
    const input = typeof example.input === 'string' ? example.input : '';
    const output =
      typeof example.output === 'string'
        ? example.output
        : typeof example.expectedOutput === 'string'
          ? example.expectedOutput
          : '';
    const explanation = typeof example.explanation === 'string' ? example.explanation : undefined;
    return [{ input, output, ...(explanation ? { explanation } : {}) }];
  });
}

function getPublicExamples(value: unknown): unknown[] {
  if (!Array.isArray(value)) return [];
  const testCasesWithVisibility = value.filter(
    (testCase) => isRecord(testCase) && ('isExample' in testCase || 'isPublic' in testCase)
  );
  if (testCasesWithVisibility.length === 0) return value;
  return testCasesWithVisibility.filter(
    (testCase) => isRecord(testCase) && (testCase.isExample === true || testCase.isPublic === true)
  );
}

function normalizeProblem(value: unknown): ProblemDetail {
  if (!isRecord(value) || (typeof value.id !== 'string' && typeof value.id !== 'number')) {
    throw new Error('Invalid problem response');
  }
  if (typeof value.title !== 'string') {
    throw new Error('Invalid problem title');
  }

  const tags = Array.isArray(value.tags)
    ? value.tags.filter((tag): tag is string => typeof tag === 'string')
    : [];
  const constraints = Array.isArray(value.constraints)
    ? value.constraints.filter((item): item is string => typeof item === 'string')
    : [];
  const rawExamples = value.examples ?? getPublicExamples(value.testCases);
  const examples = normalizeExamples(rawExamples);
  const rawStarterCode = value.starterCode ?? value.starterCodes;
  const starterCode =
    typeof rawStarterCode === 'string'
      ? rawStarterCode
      : Array.isArray(rawStarterCode) && isRecord(rawStarterCode[0])
        ? typeof rawStarterCode[0].code === 'string'
          ? rawStarterCode[0].code
          : undefined
        : undefined;
  const status =
    value.status === 'solved' || value.status === 'attempted' || value.status === 'unsolved'
      ? value.status
      : undefined;
  const acceptance =
    typeof value.acceptance === 'number'
      ? value.acceptance
      : typeof value.acceptedCount === 'number' && typeof value.submissionCount === 'number'
        ? value.submissionCount > 0
          ? (value.acceptedCount / value.submissionCount) * 100
          : 0
        : undefined;

  return {
    id: value.id,
    ...(typeof value.order === 'number' ? { order: value.order } : {}),
    title: value.title,
    difficulty: normalizeDifficulty(value.difficulty),
    tags,
    ...(status ? { status } : {}),
    description: typeof value.description === 'string' ? value.description : '',
    examples,
    constraints,
    ...(starterCode ? { starterCode } : {}),
    ...(acceptance !== undefined ? { acceptance } : {}),
  };
}

function buildQueryString(filters: ProblemFilters = {}): string {
  const params = new URLSearchParams();

  if (filters.search) {
    params.set('search', filters.search);
  }

  if (filters.difficulty) {
    params.set('difficulty', filters.difficulty.toUpperCase());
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

  const response = await apiClient.get<Problem[]>(`/problems?${query}`, config);
  const meta = response.meta;
  if (
    !Array.isArray(response.data) ||
    !meta ||
    typeof meta.page !== 'number' ||
    typeof meta.pageSize !== 'number' ||
    typeof meta.total !== 'number' ||
    typeof meta.totalPages !== 'number'
  ) {
    throw new Error('Invalid problems response');
  }
  return {
    data: response.data.map((problem) => normalizeProblem(problem)),
    meta: {
      page: meta.page,
      pageSize: meta.pageSize,
      total: meta.total,
      totalPages: meta.totalPages,
    },
  };
}

async function getProblemById(id: ProblemId, config?: RequestConfig): Promise<ProblemDetail> {
  const response = await apiClient.get<ProblemDetail>(`/problems/${id}`, config);

  return normalizeProblem(response.data);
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
  try {
    const response = await apiClient.get<ProblemStats>('/problems/stats', config);

    return response.data;
  } catch {
    throw new Error('Failed to fetch problem stats');
  }
}

export const problemsService = {
  getProblems,
  getProblemById,
  getTags,
  getStats,
};
