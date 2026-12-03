import { beforeEach, describe, expect, it, vi } from 'vitest';

import { problemsService } from './problemsService';

import type { Problem, ProblemDetail, ProblemStats } from './problemsService.types';
import type { ApiResponse } from '../api/apiClient.types';

vi.mock('../api/apiClient', () => ({
  apiClient: {
    get: vi.fn(),
  },
}));

const { apiClient } = await import('../api/apiClient');

describe('problemsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const emptyListResponse: ApiResponse<Problem[]> = {
    data: [],
    meta: { page: 1, pageSize: 20, total: 0, totalPages: 0 },
  };

  describe('buildQueryString (via getProblems)', () => {
    it('should use default page=1 and pageSize=20 when no filters are provided', async () => {
      vi.mocked(apiClient.get).mockResolvedValue(emptyListResponse);

      await problemsService.getProblems();

      expect(apiClient.get).toHaveBeenCalledWith('/problems?page=1&pageSize=20', undefined);
    });

    it('should clamp page to minimum 1 when an invalid value is passed', async () => {
      vi.mocked(apiClient.get).mockResolvedValue(emptyListResponse);

      await problemsService.getProblems({ page: -5 });

      expect(apiClient.get).toHaveBeenCalledWith(expect.stringContaining('page=1'), undefined);
    });

    it('should clamp pageSize to maximum 100 when an out-of-range value is passed', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        ...emptyListResponse,
        meta: { page: 1, pageSize: 100, total: 0, totalPages: 0 },
      });

      await problemsService.getProblems({ pageSize: 9999 });

      expect(apiClient.get).toHaveBeenCalledWith(
        expect.stringContaining('pageSize=100'),
        undefined
      );
    });
  });

  describe('getProblems', () => {
    it('should fetch problems with default pagination params', async () => {
      vi.mocked(apiClient.get).mockResolvedValue(emptyListResponse);

      await problemsService.getProblems();

      expect(apiClient.get).toHaveBeenCalledWith('/problems?page=1&pageSize=20', undefined);
    });

    it('normalizes the API list and preserves pagination metadata', async () => {
      const problem: Problem = {
        id: '00000000-0000-4000-8000-000000000501',
        title: 'Sum Two Integers',
        difficulty: 'Easy',
        tags: ['Math'],
      };
      vi.mocked(apiClient.get).mockResolvedValue({
        data: [{ ...problem, difficulty: 'EASY' }],
        meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
      });

      await expect(problemsService.getProblems()).resolves.toEqual({
        data: [{ ...problem, description: '', examples: [], constraints: [] }],
        meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
      });
    });

    it('should build query string with all filters', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: [],
        meta: { page: 2, pageSize: 10, total: 1, totalPages: 1 },
      });

      await problemsService.getProblems({
        search: 'tree',
        difficulty: 'Easy',
        status: 'solved',
        tag: 'array',
        page: 2,
        pageSize: 10,
      });

      expect(apiClient.get).toHaveBeenCalledWith(
        '/problems?search=tree&difficulty=EASY&status=solved&tag=array&page=2&pageSize=10',
        undefined
      );
    });

    it('should forward request config (server auth header)', async () => {
      vi.mocked(apiClient.get).mockResolvedValue(emptyListResponse);

      const config = { headers: { Authorization: 'Bearer test-token' } };

      await problemsService.getProblems({}, config);

      expect(apiClient.get).toHaveBeenCalledWith('/problems?page=1&pageSize=20', config);
    });
  });

  describe('getProblemById', () => {
    it('should return a problem when found', async () => {
      const mockProblem: ProblemDetail = {
        id: 1,
        title: 'Two Sum',
        difficulty: 'Easy',
        tags: ['Array', 'Hash Table'],
        description: 'Find two numbers that add up to target.',
        examples: ['Input: [2,7,11,15], target=9'],
        constraints: ['Only one valid answer exists.'],
        starterCode: 'function twoSum() {}',
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockProblem });

      const result = await problemsService.getProblemById(1);

      expect(apiClient.get).toHaveBeenCalledWith('/problems/1', undefined);
      expect(result).toEqual(mockProblem);
    });

    it('normalizes API enum values and only exposes public example cases', async () => {
      const problemId = 'c0a80101-0000-4000-8000-000000000001';
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          id: problemId,
          title: 'Two Sum',
          difficulty: 'HARD',
          tags: ['Array'],
          description: 'Find two values.',
          testCases: [
            { input: '[2, 7], 9', expectedOutput: '[0, 1]', isExample: true },
            { input: '[1, 2], 4', expectedOutput: '[]', isExample: false },
          ],
          constraints: ['2 <= nums.length'],
          starterCode: 'function twoSum() {}',
        },
      });

      const result = await problemsService.getProblemById(problemId);

      expect(apiClient.get).toHaveBeenCalledWith(`/problems/${problemId}`, undefined);
      expect(result).toMatchObject({
        id: problemId,
        difficulty: 'Hard',
        examples: [{ input: '[2, 7], 9', output: '[0, 1]' }],
      });
    });

    it('maps visible API detail cases that do not include a visibility flag', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: {
          id: '00000000-0000-4000-8000-000000000501',
          title: 'Sum Two Integers',
          difficulty: 'EASY',
          tags: ['Math'],
          description: 'Read two integers and print their sum.',
          testCases: [{ input: '2 3', explanation: 'Add both values.', order: 1 }],
          constraints: [],
        },
      });

      const result = await problemsService.getProblemById('00000000-0000-4000-8000-000000000501');

      expect(result.examples).toEqual([
        { input: '2 3', output: '', explanation: 'Add both values.' },
      ]);
    });

    it('should throw ApiError with status 404 when problem is not found', async () => {
      const apiError = {
        status: 404,
        code: 'NOT_FOUND',
        message: 'Problem not found',
      };

      vi.mocked(apiClient.get).mockRejectedValue(apiError);

      await expect(problemsService.getProblemById(999)).rejects.toMatchObject({
        status: 404,
        code: 'NOT_FOUND',
      });
    });
  });

  describe('getTags', () => {
    it('should return deduplicated and sorted tags', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: ['Tree', 'Array', 'Tree', 'Graph'],
      });

      const result = await problemsService.getTags();

      expect(apiClient.get).toHaveBeenCalledWith('/problems/tags', undefined);
      expect(result).toEqual(['Array', 'Graph', 'Tree']);
    });

    it('should return an empty array when no tags are returned', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: [] });

      const result = await problemsService.getTags();

      expect(result).toEqual([]);
    });
  });

  describe('getStats', () => {
    const mockStats: ProblemStats = { total: 100, solved: 25, attempted: 40 };

    it('should forward the server auth config (Authorization header)', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockStats });

      const config = { headers: { Authorization: 'Bearer test-token' } };

      await problemsService.getStats(config);

      expect(apiClient.get).toHaveBeenCalledWith('/problems/stats', config);
    });

    it('should call the endpoint without auth config when no argument is passed', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockStats });

      await problemsService.getStats();

      expect(apiClient.get).toHaveBeenCalledWith('/problems/stats', undefined);
    });
  });
});
