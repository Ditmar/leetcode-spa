import { beforeEach, describe, expect, it, vi } from 'vitest';

import { problemsService } from './problemsService';

import type { Problem, ProblemDetail, ProblemListResponse, ProblemStats } from '../../types';

vi.mock('../api/apiClient', () => ({
  apiClient: {
    get: vi.fn(),
  },
}));

const { apiClient } = await import('../api/apiClient');

const PROBLEM_UUID = '550e8400-e29b-41d4-a716-446655440001';

describe('problemsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('buildQueryString (via getProblems)', () => {
    it('should use default page=1 and pageSize=20 when no filters are provided', async () => {
      const mockResponse: ProblemListResponse = {
        data: [],
        meta: { page: 1, pageSize: 20, total: 0, totalPages: 0 },
      };

      vi.mocked(apiClient.get).mockResolvedValue(mockResponse as never);

      await problemsService.getProblems();

      expect(apiClient.get).toHaveBeenCalledWith('/problems?page=1&pageSize=20', undefined);
    });

    it('should clamp page to minimum 1 when an invalid value is passed', async () => {
      const mockResponse: ProblemListResponse = {
        data: [],
        meta: { page: 1, pageSize: 20, total: 0, totalPages: 0 },
      };

      vi.mocked(apiClient.get).mockResolvedValue(mockResponse as never);

      await problemsService.getProblems({ page: -5 });

      expect(apiClient.get).toHaveBeenCalledWith(expect.stringContaining('page=1'), undefined);
    });

    it('should clamp pageSize to maximum 100 when an out-of-range value is passed', async () => {
      const mockResponse: ProblemListResponse = {
        data: [],
        meta: { page: 1, pageSize: 100, total: 0, totalPages: 0 },
      };

      vi.mocked(apiClient.get).mockResolvedValue(mockResponse as never);

      await problemsService.getProblems({ pageSize: 9999 });

      expect(apiClient.get).toHaveBeenCalledWith(
        expect.stringContaining('pageSize=100'),
        undefined
      );
    });
  });

  describe('getProblems', () => {
    it('should fetch problems with ADR-003 data/meta envelope', async () => {
      const items: Problem[] = [
        {
          id: PROBLEM_UUID,
          slug: 'two-sum',
          number: 1,
          title: 'Two Sum',
          difficulty: 'easy',
          tags: ['arrays'],
          acceptanceRate: 49.2,
          status: 'solved',
        },
      ];
      const meta = { page: 1, pageSize: 20, total: 1, totalPages: 1 };

      vi.mocked(apiClient.get).mockResolvedValue({ data: items, meta });

      const result = await problemsService.getProblems();

      expect(apiClient.get).toHaveBeenCalledWith('/problems?page=1&pageSize=20', undefined);
      expect(result).toEqual({ data: items, meta });
    });

    it('should build query string with all filters', async () => {
      const mockResponse: ProblemListResponse = {
        data: [],
        meta: { page: 2, pageSize: 10, total: 1, totalPages: 1 },
      };

      vi.mocked(apiClient.get).mockResolvedValue(mockResponse as never);

      await problemsService.getProblems({
        search: 'tree',
        difficulty: 'easy',
        status: 'solved',
        tag: 'array',
        page: 2,
        pageSize: 10,
      });

      expect(apiClient.get).toHaveBeenCalledWith(
        '/problems?search=tree&difficulty=easy&status=solved&tag=array&page=2&pageSize=10',
        undefined
      );
    });

    it('should forward request config (server auth header)', async () => {
      const mockResponse: ProblemListResponse = {
        data: [],
        meta: { page: 1, pageSize: 20, total: 0, totalPages: 0 },
      };

      vi.mocked(apiClient.get).mockResolvedValue(mockResponse as never);

      const config = { headers: { Authorization: 'Bearer test-token' } };

      await problemsService.getProblems({}, config);

      expect(apiClient.get).toHaveBeenCalledWith('/problems?page=1&pageSize=20', config);
    });

    it('should preserve data and meta when apiClient returns the real ADR-003 envelope', async () => {
      const realApiBody: ProblemListResponse = {
        data: [
          {
            id: PROBLEM_UUID,
            slug: 'two-sum',
            number: 1,
            title: 'Two Sum',
            difficulty: 'easy',
            tags: ['Array'],
          },
        ],
        meta: { page: 1, pageSize: 1, total: 42, totalPages: 42 },
      };

      vi.mocked(apiClient.get).mockResolvedValue(realApiBody as never);

      const result = await problemsService.getProblems({ page: 1, pageSize: 1 });

      expect(result).toEqual(realApiBody);
    });
  });

  describe('getProblemById', () => {
    it('should return a problem when found', async () => {
      const mockProblem: ProblemDetail = {
        id: PROBLEM_UUID,
        slug: 'two-sum',
        number: 1,
        title: 'Two Sum',
        difficulty: 'easy',
        tags: ['Array', 'Hash Table'],
        description: 'Find two numbers that add up to target.',
        examples: [{ input: 'nums = [2,7,11,15], target = 9', output: '[0,1]' }],
        constraints: ['Only one valid answer exists.'],
        starterCode: 'function twoSum() {}',
        acceptanceRate: 49.2,
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockProblem });

      const result = await problemsService.getProblemById(PROBLEM_UUID);

      expect(apiClient.get).toHaveBeenCalledWith(`/problems/${PROBLEM_UUID}`, undefined);
      expect(result).toEqual(mockProblem);
    });

    it('should throw ApiError with status 404 when problem is not found', async () => {
      const apiError = {
        status: 404,
        code: 'NOT_FOUND',
        message: 'Problem not found',
      };

      vi.mocked(apiClient.get).mockRejectedValue(apiError);

      await expect(
        problemsService.getProblemById('550e8400-e29b-41d4-a716-446655449999')
      ).rejects.toMatchObject({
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

      const result = await problemsService.getStats();

      expect(apiClient.get).toHaveBeenCalledWith('/problems/stats', undefined);
      expect(result).toEqual(mockStats);
    });

    it('should return stats directly when the API sends the stats object without a data envelope', async () => {
      const directApiBody = { total: 42, solved: 5, attempted: 3, unsolved: 34 };
      vi.mocked(apiClient.get).mockResolvedValue(directApiBody as never);

      const result = await problemsService.getStats();

      expect(result).toEqual(directApiBody);
    });

    it('should propagate ApiError instead of hiding it behind a generic error', async () => {
      const apiError = {
        status: 404,
        code: 'NOT_FOUND',
        message: 'Stats endpoint not found',
      };

      vi.mocked(apiClient.get).mockRejectedValue(apiError);

      await expect(problemsService.getStats()).rejects.toEqual(apiError);
    });

    it('should propagate network or server errors directly', async () => {
      const serverError = {
        status: 503,
        code: 'SERVICE_UNAVAILABLE',
        message: 'Upstream API is down',
      };

      vi.mocked(apiClient.get).mockRejectedValue(serverError);

      await expect(problemsService.getStats()).rejects.toEqual(serverError);
    });
  });
});
