import type {
  Difficulty,
  Problem,
  ProblemFilters,
  ProblemListResponse,
  ProblemStatus,
} from '../../types';

/**
 * In-memory problems used in development when `PUBLIC_USE_MOCK_API=true` and in unit tests/stories.
 * Uses the canonical ADR-003 `Problem` shape (`id`, `slug`, `number`, lowercase `difficulty`)
 * and `{ data, meta }` pagination envelope.
 */

const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

type MockProblemSeed = [number, string, Difficulty, string[], ProblemStatus?];

const SEED: MockProblemSeed[] = [
  [1, 'Two Sum', 'easy', ['array', 'hash-table'], 'solved'],
  [2, 'Add Two Numbers', 'medium', ['linked-list', 'math', 'recursion'], 'attempted'],
  [3, 'Longest Substring Without Repeating Characters', 'medium', ['string', 'sliding-window']],
  [4, 'Median of Two Sorted Arrays', 'hard', ['array', 'binary-search', 'divide-and-conquer']],
  [5, 'Longest Palindromic Substring', 'medium', ['string', 'dynamic-programming']],
  [6, 'Zigzag Conversion', 'medium', ['string']],
  [7, 'Reverse Integer', 'medium', ['math'], 'solved'],
  [8, 'String to Integer (atoi)', 'medium', ['string']],
  [9, 'Palindrome Number', 'easy', ['math'], 'solved'],
  [10, 'Regular Expression Matching', 'hard', ['string', 'dynamic-programming', 'recursion']],
  [11, 'Container With Most Water', 'medium', ['array', 'two-pointers', 'greedy']],
  [13, 'Roman to Integer', 'easy', ['math', 'string', 'hash-table']],
  [14, 'Longest Common Prefix', 'easy', ['string'], 'attempted'],
  [15, '3Sum', 'medium', ['array', 'two-pointers', 'sorting']],
  [17, 'Letter Combinations of a Phone Number', 'medium', ['string', 'backtracking']],
  [19, 'Remove Nth Node From End of List', 'medium', ['linked-list', 'two-pointers']],
  [20, 'Valid Parentheses', 'easy', ['string', 'stack'], 'solved'],
  [21, 'Merge Two Sorted Lists', 'easy', ['linked-list', 'recursion']],
  [22, 'Generate Parentheses', 'medium', ['string', 'backtracking', 'dynamic-programming']],
  [23, 'Merge k Sorted Lists', 'hard', ['linked-list', 'heap', 'divide-and-conquer']],
  [26, 'Remove Duplicates from Sorted Array', 'easy', ['array', 'two-pointers']],
  [33, 'Search in Rotated Sorted Array', 'medium', ['array', 'binary-search']],
  [35, 'Search Insert Position', 'easy', ['array', 'binary-search']],
  [42, 'Trapping Rain Water', 'hard', ['array', 'two-pointers', 'stack']],
  [70, 'Climbing Stairs', 'easy', ['math', 'dynamic-programming'], 'solved'],
];

function toSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function toProblemUuid(num: number): string {
  return `550e8400-e29b-41d4-a716-${String(num).padStart(12, '0')}`;
}

export const MOCK_PROBLEM_CATALOG: Problem[] = SEED.map(
  ([number, title, difficulty, tags, status]) => ({
    id: toProblemUuid(number),
    slug: toSlug(title),
    number,
    title,
    difficulty,
    tags,
    status: status ?? 'unsolved',
  })
);

function clampPage(value: number | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(1, Math.floor(value)) : 1;
}

function clampPageSize(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return DEFAULT_PAGE_SIZE;
  return Math.min(MAX_PAGE_SIZE, Math.max(1, Math.floor(value)));
}

export function filterMockProblems(
  problems: Problem[],
  filters: ProblemFilters = {}
): ProblemListResponse {
  const search = filters.search?.trim().toLowerCase() ?? '';

  const filtered = problems.filter((problem) => {
    if (
      search &&
      !problem.title.toLowerCase().includes(search) &&
      String(problem.number) !== search &&
      problem.id.toLowerCase() !== search
    ) {
      return false;
    }
    if (filters.difficulty && problem.difficulty !== filters.difficulty) return false;
    if (filters.status && (problem.status ?? 'unsolved') !== filters.status) return false;
    if (filters.tag && !problem.tags.includes(filters.tag)) return false;
    return true;
  });

  const pageSize = clampPageSize(filters.pageSize);
  const total = filtered.length;
  const totalPages = Math.ceil(total / pageSize);
  const page = clampPage(filters.page);
  const start = (page - 1) * pageSize;

  return {
    data: filtered.slice(start, start + pageSize),
    meta: { page, pageSize, total, totalPages },
  };
}

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });
}

/** Small delay so loading states are visible in development. */
const MOCK_LATENCY_MS = 250;

export const mockProblemsService = {
  async getProblems(
    filters: ProblemFilters = {},
    config?: { signal?: AbortSignal }
  ): Promise<ProblemListResponse> {
    await wait(MOCK_LATENCY_MS, config?.signal);
    return filterMockProblems(MOCK_PROBLEM_CATALOG, filters);
  },

  async getTags(): Promise<string[]> {
    const tags = new Set(MOCK_PROBLEM_CATALOG.flatMap((problem) => problem.tags));
    return [...tags].sort((a, b) => a.localeCompare(b));
  },
};
