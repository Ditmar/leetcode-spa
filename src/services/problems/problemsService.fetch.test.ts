import { afterEach, describe, expect, it, vi } from 'vitest';

import { problemsService } from './problemsService';

/**
 * These tests stub `fetch`, not `apiClient`, so they check the real path:
 * API body → apiClient → problemsService. The API answers the list with the
 * ADR-003 envelope `{ data: [...], meta }` (api-leetcode `next`).
 */
function stubFetchJson(body: unknown, status = 200) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    statusText: 'OK',
    json: async () => body,
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const apiProblem = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  number: 1,
  status: 'unsolved',
  slug: 'two-sum',
  title: 'Two Sum',
  difficulty: 'EASY',
  tags: ['Array', 'Hash Table'],
  acceptedCount: 3,
  submissionCount: 5,
  acceptanceRate: 60,
  isActive: true,
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('problemsService.getProblems with the real API shape', () => {
  it('returns the list and the pagination meta from { data, meta }', async () => {
    const fetchMock = stubFetchJson({
      data: [apiProblem],
      meta: { page: 2, pageSize: 20, total: 21, totalPages: 2 },
    });

    const result = await problemsService.getProblems({ page: 2 });

    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('/problems?page=2&pageSize=20');
    expect(result.meta).toEqual({ page: 2, pageSize: 20, total: 21, totalPages: 2 });
    expect(result.data).toHaveLength(1);
    expect(result.data[0]).toMatchObject({
      id: apiProblem.id,
      title: 'Two Sum',
      difficulty: 'Easy',
      tags: ['Array', 'Hash Table'],
    });
  });

  it('maps lowercase difficulties too (ADR-003, after API-042)', async () => {
    stubFetchJson({
      data: [{ ...apiProblem, difficulty: 'hard' }],
      meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
    });

    const result = await problemsService.getProblems();

    expect(result.data[0]?.difficulty).toBe('Hard');
  });

  it.each([
    ['an array without meta', [apiProblem]],
    ['data that is not a list', { data: { data: [] }, meta: { totalPages: 1 } }],
    ['meta without totalPages', { data: [], meta: { page: 1, pageSize: 20, total: 0 } }],
    ['an empty body', null],
  ])('rejects %s with INVALID_RESPONSE instead of crashing', async (_name, body) => {
    stubFetchJson(body);

    await expect(problemsService.getProblems()).rejects.toMatchObject({
      status: 502,
      code: 'INVALID_RESPONSE',
    });
  });
});
