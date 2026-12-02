import { beforeEach, describe, expect, it, vi } from 'vitest';

import { problemsService } from '../../../services/problems/problemsService';

import { loadProblemDetailPage } from './problemDetailLoader';

import type { ApiError, ProblemDetail } from '../../../types';

const ID_1 = '550e8400-e29b-41d4-a716-446655440001';
const ID_5 = '550e8400-e29b-41d4-a716-446655440005';
const ID_10 = '550e8400-e29b-41d4-a716-446655440010';
const ID_12 = '550e8400-e29b-41d4-a716-446655440012';
const ID_99 = '550e8400-e29b-41d4-a716-446655440099';
const ID_100 = '550e8400-e29b-41d4-a716-446655440100';
const ID_105 = '550e8400-e29b-41d4-a716-446655440105';
const ID_MISSING = '550e8400-e29b-41d4-a716-446655449999';

const mockProblem: ProblemDetail = {
  id: ID_5,
  slug: 'longest-palindromic-substring',
  number: 5,
  title: 'Longest Palindromic Substring',
  difficulty: 'medium',
  tags: ['String', 'Dynamic Programming'],
  description: 'Given a string s, return the longest palindromic substring in s.',
  examples: [{ input: 's = "babad"', output: '"bab"' }],
  constraints: ['1 <= s.length <= 1000'],
  acceptanceRate: 34.2,
};

describe('loadProblemDetailPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns 404 not-found for invalid problem IDs without calling the API', async () => {
    const getByIdSpy = vi.spyOn(problemsService, 'getProblemById');

    await expect(loadProblemDetailPage(undefined)).resolves.toEqual({
      kind: 'not-found',
      status: 404,
      problemId: null,
    });
    await expect(loadProblemDetailPage('abc')).resolves.toEqual({
      kind: 'not-found',
      status: 404,
      problemId: null,
    });
    await expect(loadProblemDetailPage('0')).resolves.toEqual({
      kind: 'not-found',
      status: 404,
      problemId: null,
    });
    await expect(loadProblemDetailPage('-3')).resolves.toEqual({
      kind: 'not-found',
      status: 404,
      problemId: null,
    });
    await expect(loadProblemDetailPage('1.5')).resolves.toEqual({
      kind: 'not-found',
      status: 404,
      problemId: null,
    });

    expect(getByIdSpy).not.toHaveBeenCalled();
  });

  it('returns 404 not-found when API responds with status 404', async () => {
    const api404: ApiError = {
      status: 404,
      code: 'NOT_FOUND',
      message: 'Problem not found',
    };
    vi.spyOn(problemsService, 'getProblemById').mockRejectedValue(api404);

    const result = await loadProblemDetailPage(ID_MISSING);

    expect(result).toEqual({
      kind: 'not-found',
      status: 404,
      problemId: ID_MISSING,
    });
  });

  it('returns 503 error state when API responds with 500 or non-404 ApiError', async () => {
    const api500: ApiError = {
      status: 500,
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Database failure',
    };
    vi.spyOn(problemsService, 'getProblemById').mockRejectedValue(api500);

    const result = await loadProblemDetailPage(ID_1);

    expect(result).toEqual({
      kind: 'error',
      status: 503,
      problemId: ID_1,
    });
  });

  it('returns 503 error state on network timeout or unexpected error', async () => {
    vi.spyOn(problemsService, 'getProblemById').mockRejectedValue(new Error('Request timed out'));

    const result = await loadProblemDetailPage(ID_1);

    expect(result).toEqual({
      kind: 'error',
      status: 503,
      problemId: ID_1,
    });
  });

  it('resolves prev/next problem IDs from the API list even when numbers have gaps', async () => {
    vi.spyOn(problemsService, 'getProblemById').mockResolvedValue(mockProblem);
    vi.spyOn(problemsService, 'getProblems').mockResolvedValue({
      data: [
        { id: ID_1, slug: 'two-sum', number: 1, title: 'Two Sum', difficulty: 'easy', tags: [] },
        {
          id: ID_5,
          slug: 'longest-palindromic-substring',
          number: 5,
          title: 'Longest Palindromic Substring',
          difficulty: 'medium',
          tags: [],
        },
        {
          id: ID_12,
          slug: 'integer-to-roman',
          number: 12,
          title: 'Integer to Roman',
          difficulty: 'medium',
          tags: [],
        },
      ],
      meta: { page: 1, pageSize: 100, total: 3, totalPages: 1 },
    });

    const authConfig = { headers: { Authorization: 'Bearer token-123' } };
    const result = await loadProblemDetailPage(ID_5, authConfig);

    expect(problemsService.getProblemById).toHaveBeenCalledWith(ID_5, authConfig);
    expect(problemsService.getProblems).toHaveBeenCalledWith(
      { page: 1, pageSize: 100 },
      authConfig
    );
    expect(result).toEqual({
      kind: 'ok',
      status: 200,
      problem: mockProblem,
      prevProblemId: ID_1,
      nextProblemId: ID_12,
    });
  });

  it('omits nextProblemId on the last problem and prevProblemId on the first problem', async () => {
    const problems = [
      {
        id: ID_1,
        slug: 'first',
        number: 1,
        title: 'First',
        difficulty: 'easy' as const,
        tags: [],
      },
      {
        id: ID_10,
        slug: 'last',
        number: 10,
        title: 'Last',
        difficulty: 'hard' as const,
        tags: [],
      },
    ];
    vi.spyOn(problemsService, 'getProblems').mockResolvedValue({
      data: problems,
      meta: { page: 1, pageSize: 100, total: 2, totalPages: 1 },
    });

    vi.spyOn(problemsService, 'getProblemById').mockResolvedValueOnce({
      ...mockProblem,
      id: ID_1,
    });
    const firstResult = await loadProblemDetailPage(ID_1);
    expect(firstResult).toMatchObject({
      kind: 'ok',
      prevProblemId: undefined,
      nextProblemId: ID_10,
    });

    vi.spyOn(problemsService, 'getProblemById').mockResolvedValueOnce({
      ...mockProblem,
      id: ID_10,
    });
    const lastResult = await loadProblemDetailPage(ID_10);
    expect(lastResult).toMatchObject({
      kind: 'ok',
      prevProblemId: ID_1,
      nextProblemId: undefined,
    });
  });

  it('resolves nextProblemId across pagination boundary when problem is last on page 1', async () => {
    vi.spyOn(problemsService, 'getProblemById').mockResolvedValue({ ...mockProblem, id: ID_100 });
    vi.spyOn(problemsService, 'getProblems')
      .mockResolvedValueOnce({
        data: [
          { id: ID_99, slug: 'prev', number: 99, title: 'Prev', difficulty: 'easy', tags: [] },
          {
            id: ID_100,
            slug: 'page-end',
            number: 100,
            title: 'PageEnd',
            difficulty: 'medium',
            tags: [],
          },
        ],
        meta: { page: 1, pageSize: 100, total: 101, totalPages: 2 },
      })
      .mockResolvedValueOnce({
        data: [
          {
            id: ID_105,
            slug: 'next-page-first',
            number: 105,
            title: 'NextPageFirst',
            difficulty: 'hard',
            tags: [],
          },
        ],
        meta: { page: 2, pageSize: 100, total: 101, totalPages: 2 },
      });

    const result = await loadProblemDetailPage(ID_100);
    expect(result).toMatchObject({
      kind: 'ok',
      prevProblemId: ID_99,
      nextProblemId: ID_105,
    });
  });

  it('gracefully omits prev/next links if fetching neighbors list fails', async () => {
    vi.spyOn(problemsService, 'getProblemById').mockResolvedValue(mockProblem);
    vi.spyOn(problemsService, 'getProblems').mockRejectedValue(new Error('List unavailable'));

    const result = await loadProblemDetailPage(ID_5);
    expect(result).toEqual({
      kind: 'ok',
      status: 200,
      problem: mockProblem,
      prevProblemId: undefined,
      nextProblemId: undefined,
    });
  });
});
