import { beforeEach, describe, expect, it, vi } from 'vitest';

import { problemsService } from '../../../services/problems/problemsService';

import { loadProblemDetailPage } from './problemDetailLoader';

import type { ApiError } from '../../../services/api/apiClient.types';
import type { ProblemDetail } from '../../../services/problems/problemsService.types';

const mockProblem: ProblemDetail = {
  id: 5,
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

    const result = await loadProblemDetailPage('99999');

    expect(result).toEqual({
      kind: 'not-found',
      status: 404,
      problemId: 99999,
    });
  });

  it('accepts UUID problem IDs from the API', async () => {
    const problemId = 'c0a80101-0000-4000-8000-000000000001';
    vi.spyOn(problemsService, 'getProblemById').mockResolvedValue({
      ...mockProblem,
      id: problemId,
    });
    vi.spyOn(problemsService, 'getProblems').mockResolvedValue({
      data: [{ id: problemId, title: mockProblem.title, difficulty: 'Medium', tags: [] }],
      meta: { page: 1, pageSize: 100, total: 1, totalPages: 1 },
    });

    const result = await loadProblemDetailPage(problemId);

    expect(problemsService.getProblemById).toHaveBeenCalledWith(problemId, undefined);
    expect(result).toMatchObject({ kind: 'ok', problem: { id: problemId } });
  });

  it('returns 503 error state when API responds with 500 or non-404 ApiError', async () => {
    const api500: ApiError = {
      status: 500,
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Database failure',
    };
    vi.spyOn(problemsService, 'getProblemById').mockRejectedValue(api500);

    const result = await loadProblemDetailPage('1');

    expect(result).toEqual({
      kind: 'error',
      status: 503,
      problemId: 1,
    });
  });

  it('returns 503 error state on network timeout or unexpected error', async () => {
    vi.spyOn(problemsService, 'getProblemById').mockRejectedValue(new Error('Request timed out'));

    const result = await loadProblemDetailPage('1');

    expect(result).toEqual({
      kind: 'error',
      status: 503,
      problemId: 1,
    });
  });

  it('resolves prev/next problem IDs from the API list even when IDs have gaps', async () => {
    vi.spyOn(problemsService, 'getProblemById').mockResolvedValue(mockProblem);
    vi.spyOn(problemsService, 'getProblems').mockResolvedValue({
      data: [
        { id: 1, title: 'Two Sum', difficulty: 'Easy', tags: [] },
        { id: 5, title: 'Longest Palindromic Substring', difficulty: 'Medium', tags: [] },
        { id: 12, title: 'Integer to Roman', difficulty: 'Medium', tags: [] },
      ],
      meta: { page: 1, pageSize: 100, total: 3, totalPages: 1 },
    });

    const authConfig = { headers: { Authorization: 'Bearer token-123' } };
    const result = await loadProblemDetailPage('5', authConfig);

    expect(problemsService.getProblemById).toHaveBeenCalledWith(5, authConfig);
    expect(problemsService.getProblems).toHaveBeenCalledWith(
      { page: 1, pageSize: 100 },
      authConfig
    );
    expect(result).toEqual({
      kind: 'ok',
      status: 200,
      problem: mockProblem,
      prevProblemId: 1,
      nextProblemId: 12,
    });
  });

  it('omits nextProblemId on the last problem and prevProblemId on the first problem', async () => {
    const problems = [
      { id: 1, title: 'First', difficulty: 'Easy' as const, tags: [] },
      { id: 10, title: 'Last', difficulty: 'Hard' as const, tags: [] },
    ];
    vi.spyOn(problemsService, 'getProblems').mockResolvedValue({
      data: problems,
      meta: { page: 1, pageSize: 100, total: 2, totalPages: 1 },
    });

    vi.spyOn(problemsService, 'getProblemById').mockResolvedValueOnce({ ...mockProblem, id: 1 });
    const firstResult = await loadProblemDetailPage('1');
    expect(firstResult).toMatchObject({
      kind: 'ok',
      prevProblemId: undefined,
      nextProblemId: 10,
    });

    vi.spyOn(problemsService, 'getProblemById').mockResolvedValueOnce({ ...mockProblem, id: 10 });
    const lastResult = await loadProblemDetailPage('10');
    expect(lastResult).toMatchObject({
      kind: 'ok',
      prevProblemId: 1,
      nextProblemId: undefined,
    });
  });

  it('resolves nextProblemId across pagination boundary when problem is last on page 1', async () => {
    vi.spyOn(problemsService, 'getProblemById').mockResolvedValue({ ...mockProblem, id: 100 });
    vi.spyOn(problemsService, 'getProblems')
      .mockResolvedValueOnce({
        data: [
          { id: 99, title: 'Prev', difficulty: 'Easy', tags: [] },
          { id: 100, title: 'PageEnd', difficulty: 'Medium', tags: [] },
        ],
        meta: { page: 1, pageSize: 100, total: 101, totalPages: 2 },
      })
      .mockResolvedValueOnce({
        data: [{ id: 105, title: 'NextPageFirst', difficulty: 'Hard', tags: [] }],
        meta: { page: 2, pageSize: 100, total: 101, totalPages: 2 },
      });

    const result = await loadProblemDetailPage('100');
    expect(result).toMatchObject({
      kind: 'ok',
      prevProblemId: 99,
      nextProblemId: 105,
    });
  });

  it('gracefully omits prev/next links if fetching neighbors list fails', async () => {
    vi.spyOn(problemsService, 'getProblemById').mockResolvedValue(mockProblem);
    vi.spyOn(problemsService, 'getProblems').mockRejectedValue(new Error('List unavailable'));

    const result = await loadProblemDetailPage('5');
    expect(result).toEqual({
      kind: 'ok',
      status: 200,
      problem: mockProblem,
      prevProblemId: undefined,
      nextProblemId: undefined,
    });
  });
});
