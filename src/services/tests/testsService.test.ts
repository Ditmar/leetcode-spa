import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '../api/apiClient';

import { testsService } from './testsService';

vi.mock('../api/apiClient', () => ({ apiClient: { get: vi.fn() } }));

const id = '11111111-1111-4111-8111-111111111111';
const item = {
  id,
  name: 'Test',
  description: '<script>text only</script>',
  company: null,
  difficulty: 'EASY',
  duration: 30,
  totalQuestions: 2,
};
const pagination = { page: 1, limit: 10, total: 1, totalPages: 1 };

describe('testsService contract', () => {
  beforeEach(() => vi.clearAllMocks());
  it('uses actual API list pagination, encodes search and forwards cancellation', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({
      data: [item],
      companies: [],
      pagination,
    } as never);
    const signal = new AbortController().signal;
    expect(await testsService.list({ search: 'A&B', companyId: id }, { signal })).toEqual({
      data: [item],
      pagination,
      companies: [],
    });
    expect(apiClient.get).toHaveBeenCalledWith(
      `/tests?search=A%26B&companyId=${id}&page=1&limit=10`,
      { signal }
    );
  });
  it('rejects invalid filters before sending a request', async () => {
    await expect(testsService.list({ page: -1 })).rejects.toMatchObject({ status: 400 });
    await expect(testsService.list({ companyId: '../admin' })).rejects.toMatchObject({
      status: 400,
    });
    expect(apiClient.get).not.toHaveBeenCalled();
  });
  it('rejects malformed server data and retains real API errors', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: [] });
    await expect(testsService.list()).rejects.toMatchObject({ status: 502 });
    vi.mocked(apiClient.get).mockRejectedValue({ status: 503, code: 'UNAVAILABLE' });
    await expect(testsService.detail(id)).rejects.toMatchObject({ status: 503 });
  });
  it('validates detail IDs and strips unexpected answer fields', async () => {
    await expect(testsService.detail('../admin')).rejects.toMatchObject({ status: 400 });
    vi.mocked(apiClient.get).mockResolvedValue({ data: { ...item, correctAnswer: 'secret' } });
    expect(await testsService.detail(id)).toEqual(item);
  });
});
