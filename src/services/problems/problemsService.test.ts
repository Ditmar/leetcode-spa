import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '../api/apiClient';

import { problemsService } from './problemsService';

vi.mock('../api/apiClient', () => ({ apiClient: { get: vi.fn() } }));
const id = '00000000-0000-4000-8000-000000000001';
const summary = {
  id,
  number: 7,
  slug: 'two-sum',
  title: 'Two Sum',
  difficulty: 'easy',
  tags: ['Array'],
  status: 'unsolved',
  acceptanceRate: 50,
};
const meta = { page: 1, pageSize: 20, total: 1, totalPages: 1 };

describe('problemsService canonical API-029 contract', () => {
  beforeEach(() => vi.resetAllMocks());
  it('reads the actual list envelope and normalizes difficulty without replacing UUIDs', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: [summary], meta });
    const value = await problemsService.getProblems();
    expect(value).toEqual({ data: [{ ...summary, difficulty: 'Easy' }], meta });
    expect(apiClient.get).toHaveBeenCalledWith('/problems?page=1&pageSize=20', undefined);
  });
  it('encodes filters and clamps pagination', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: [], meta });
    await problemsService.getProblems({
      search: 'a & b',
      difficulty: 'Hard',
      status: 'solved',
      tag: 'Hash Table',
      page: -5,
      pageSize: 999,
    });
    expect(apiClient.get).toHaveBeenCalledWith(
      '/problems?search=a+%26+b&difficulty=hard&status=solved&tag=Hash+Table&page=1&pageSize=100',
      undefined
    );
  });
  it('normalizes JSON examples and starters without inventing a public expected answer', async () => {
    const detail = {
      ...summary,
      description: 'Find indices',
      constraints: ['n >= 2'],
      functionName: 'twoSum',
      examples: [{ id, input: [[2, 7], 9], explanation: null, order: 1 }],
      starterCodes: [{ language: 'javascript', code: 'function twoSum() {}' }],
    };
    vi.mocked(apiClient.get).mockResolvedValue({ data: detail });
    const value = await problemsService.getProblemById(id);
    expect(value.examples).toEqual([{ input: '[[2,7],9]', explanation: undefined }]);
    expect(value.starterCodes).toEqual(detail.starterCodes);
    expect(value).not.toHaveProperty('expectedOutput');
    expect(value.number).toBe(7);
    expect(apiClient.get).toHaveBeenCalledWith(`/problems/${id}`, undefined);
  });
  it('rejects invalid IDs without requesting an endpoint', async () => {
    await expect(problemsService.getProblemById('7')).rejects.toThrow();
    expect(apiClient.get).not.toHaveBeenCalled();
  });
  it.each([
    { data: { data: [summary], meta } },
    { data: [{ ...summary, id: 7 }], meta },
    { data: [{ ...summary, difficulty: 'unknown' }], meta },
  ])('rejects an incompatible list response', async (response) => {
    vi.mocked(apiClient.get).mockResolvedValue(response as never);
    await expect(problemsService.getProblems()).rejects.toThrow();
  });
  it('preserves upstream errors for 404 versus outage handling', async () => {
    const failure = { status: 503, message: 'Unavailable' };
    vi.mocked(apiClient.get).mockRejectedValue(failure);
    await expect(problemsService.getProblemById(id)).rejects.toBe(failure);
  });
  it('deduplicates and sorts tags', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: ['Z', 'A', 'A'] });
    await expect(problemsService.getTags()).resolves.toEqual(['A', 'Z']);
  });
  it('uses zero personal progress for anonymous public stats', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({
      data: { total: 20, byDifficulty: { easy: 5, medium: 10, hard: 5 } },
    });
    await expect(problemsService.getStats()).resolves.toMatchObject({
      total: 20,
      solved: 0,
      attempted: 0,
    });
  });
});

describe('stats and server auth compatibility', () => {
  beforeEach(() => vi.resetAllMocks());
  it.each([
    { data: { total: 42, solved: 5, attempted: 3 } },
    { total: 42, solved: 5, attempted: 3 },
  ])('keeps direct and enveloped home stats', async (body) => {
    vi.mocked(apiClient.get).mockResolvedValue(body as never);
    await expect(problemsService.getStats()).resolves.toMatchObject({
      total: 42,
      solved: 5,
      attempted: 3,
    });
  });
  it('preserves upstream stats errors', async () => {
    const failure = { status: 503, code: 'SERVICE_UNAVAILABLE', message: 'Unavailable' };
    vi.mocked(apiClient.get).mockRejectedValue(failure);
    await expect(problemsService.getStats()).rejects.toBe(failure);
  });
  it('forwards server auth to the canonical list', async () => {
    const config = { headers: { Authorization: 'Bearer test-token' } };
    vi.mocked(apiClient.get).mockResolvedValue({ data: [summary], meta });
    await problemsService.getProblems({}, config);
    expect(apiClient.get).toHaveBeenCalledWith('/problems?page=1&pageSize=20', config);
  });
});
