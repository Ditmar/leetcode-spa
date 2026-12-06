import { beforeEach, describe, expect, it, vi } from 'vitest';

import { problemsService } from '../../../services/problems/problemsService';

import { loadProblemDetailPage } from './problemDetailLoader';

import type { ApiError } from '../../../services/api/apiClient.types';
import type { ProblemDetail } from '../../../services/problems/problemsService.types';

const mockProblem: ProblemDetail = {
  id: '00000000-0000-4000-8000-000000000005',
  title: 'Longest Palindromic Substring',
  difficulty: 'Medium',
  tags: ['String', 'Dynamic Programming'],
  description: 'Given a string s, return the longest palindromic substring in s.',
  examples: [{ input: 's = "babad"', output: '"bab"' }],
  constraints: ['1 <= s.length <= 1000'],
  acceptance: 34.2,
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

    const result = await loadProblemDetailPage('00000000-0000-4000-8000-000000099999');

    expect(result).toEqual({
      kind: 'not-found',
      status: 404,
      problemId: '00000000-0000-4000-8000-000000099999',
    });
  });

  it('returns 503 error state when API responds with 500 or non-404 ApiError', async () => {
    const api500: ApiError = {
      status: 500,
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Database failure',
    };
    vi.spyOn(problemsService, 'getProblemById').mockRejectedValue(api500);

    const result = await loadProblemDetailPage('00000000-0000-4000-8000-000000000001');

    expect(result).toEqual({
      kind: 'error',
      status: 503,
      problemId: '00000000-0000-4000-8000-000000000001',
    });
  });

  it('returns 503 error state on network timeout or unexpected error', async () => {
    vi.spyOn(problemsService, 'getProblemById').mockRejectedValue(new Error('Request timed out'));

    const result = await loadProblemDetailPage('00000000-0000-4000-8000-000000000001');

    expect(result).toEqual({
      kind: 'error',
      status: 503,
      problemId: '00000000-0000-4000-8000-000000000001',
    });
  });

  it('resolves prev/next problem IDs from the API list even when IDs have gaps', async () => {
    vi.spyOn(problemsService, 'getProblemById').mockResolvedValue(mockProblem);
    vi.spyOn(problemsService, 'getProblems').mockResolvedValue({
      data: [
        {
          id: '00000000-0000-4000-8000-000000000001',
          title: 'Two Sum',
          difficulty: 'Easy',
          tags: [],
        },
        {
          id: '00000000-0000-4000-8000-000000000005',
          title: 'Longest Palindromic Substring',
          difficulty: 'Medium',
          tags: [],
        },
        {
          id: '00000000-0000-4000-8000-000000000012',
          title: 'Integer to Roman',
          difficulty: 'Medium',
          tags: [],
        },
      ],
      meta: { page: 1, pageSize: 100, total: 3, totalPages: 1 },
    });

    const authConfig = { headers: { Authorization: 'Bearer token-123' } };
    const result = await loadProblemDetailPage('00000000-0000-4000-8000-000000000005', authConfig);

    expect(problemsService.getProblemById).toHaveBeenCalledWith(
      '00000000-0000-4000-8000-000000000005',
      authConfig
    );
    expect(problemsService.getProblems).toHaveBeenCalledWith(
      { page: 1, pageSize: 100 },
      authConfig
    );
    expect(result).toEqual({
      kind: 'ok',
      status: 200,
      problem: mockProblem,
      prevProblemId: '00000000-0000-4000-8000-000000000001',
      nextProblemId: '00000000-0000-4000-8000-000000000012',
    });
  });

  it('omits nextProblemId on the last problem and prevProblemId on the first problem', async () => {
    const problems = [
      {
        id: '00000000-0000-4000-8000-000000000001',
        title: 'First',
        difficulty: 'Easy' as const,
        tags: [],
      },
      {
        id: '00000000-0000-4000-8000-000000000010',
        title: 'Last',
        difficulty: 'Hard' as const,
        tags: [],
      },
    ];
    vi.spyOn(problemsService, 'getProblems').mockResolvedValue({
      data: problems,
      meta: { page: 1, pageSize: 100, total: 2, totalPages: 1 },
    });

    vi.spyOn(problemsService, 'getProblemById').mockResolvedValueOnce({
      ...mockProblem,
      id: '00000000-0000-4000-8000-000000000001',
    });
    const firstResult = await loadProblemDetailPage('00000000-0000-4000-8000-000000000001');
    expect(firstResult).toMatchObject({
      kind: 'ok',
      prevProblemId: undefined,
      nextProblemId: '00000000-0000-4000-8000-000000000010',
    });

    vi.spyOn(problemsService, 'getProblemById').mockResolvedValueOnce({
      ...mockProblem,
      id: '00000000-0000-4000-8000-000000000010',
    });
    const lastResult = await loadProblemDetailPage('00000000-0000-4000-8000-000000000010');
    expect(lastResult).toMatchObject({
      kind: 'ok',
      prevProblemId: '00000000-0000-4000-8000-000000000001',
      nextProblemId: undefined,
    });
  });

  it('resolves nextProblemId across pagination boundary when problem is last on page 1', async () => {
    vi.spyOn(problemsService, 'getProblemById').mockResolvedValue({
      ...mockProblem,
      id: '00000000-0000-4000-8000-000000000100',
    });
    vi.spyOn(problemsService, 'getProblems')
      .mockResolvedValueOnce({
        data: [
          {
            id: '00000000-0000-4000-8000-000000000099',
            title: 'Prev',
            difficulty: 'Easy',
            tags: [],
          },
          {
            id: '00000000-0000-4000-8000-000000000100',
            title: 'PageEnd',
            difficulty: 'Medium',
            tags: [],
          },
        ],
        meta: { page: 1, pageSize: 100, total: 101, totalPages: 2 },
      })
      .mockResolvedValueOnce({
        data: [
          {
            id: '00000000-0000-4000-8000-000000000105',
            title: 'NextPageFirst',
            difficulty: 'Hard',
            tags: [],
          },
        ],
        meta: { page: 2, pageSize: 100, total: 101, totalPages: 2 },
      });

    const result = await loadProblemDetailPage('00000000-0000-4000-8000-000000000100');
    expect(result).toMatchObject({
      kind: 'ok',
      prevProblemId: '00000000-0000-4000-8000-000000000099',
      nextProblemId: '00000000-0000-4000-8000-000000000105',
    });
  });

  it('gracefully omits prev/next links if fetching neighbors list fails', async () => {
    vi.spyOn(problemsService, 'getProblemById').mockResolvedValue(mockProblem);
    vi.spyOn(problemsService, 'getProblems').mockRejectedValue(new Error('List unavailable'));

    const result = await loadProblemDetailPage('00000000-0000-4000-8000-000000000005');
    expect(result).toEqual({
      kind: 'ok',
      status: 200,
      problem: mockProblem,
      prevProblemId: undefined,
      nextProblemId: undefined,
    });
  });
});
