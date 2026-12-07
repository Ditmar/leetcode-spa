import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '../api/apiClient';

import { testSessionsService } from './testSessionsService';
import { testStartService } from './testStartService';

vi.mock('../api/apiClient', () => ({ apiClient: { post: vi.fn() } }));
vi.mock('./testSessionsService', () => ({ testSessionsService: { resume: vi.fn() } }));
const testId = '11111111-1111-4111-8111-111111111111';
const sessionId = '22222222-2222-4222-8222-222222222222';
describe('explicit test start', () => {
  beforeEach(() => vi.resetAllMocks());
  it('recovers an existing session without issuing a start mutation', async () => {
    vi.mocked(testSessionsService.resume).mockResolvedValue({ sessionId } as never);
    await expect(testStartService.begin(testId)).resolves.toBe(sessionId);
    expect(apiClient.post).not.toHaveBeenCalled();
  });
  it.each([
    { status: 404, message: 'Route not found' },
    { status: 401, message: 'No active session found' },
    { status: 503, message: 'Unavailable' },
    { status: 404 },
  ])('never starts after an unconfirmed absence: %j', async (error) => {
    vi.mocked(testSessionsService.resume).mockRejectedValue(error);
    await expect(testStartService.begin(testId)).rejects.toEqual(error);
    expect(apiClient.post).not.toHaveBeenCalled();
  });
  it('creates only after the exact legacy absence response and validates the acknowledgement', async () => {
    vi.mocked(testSessionsService.resume).mockRejectedValue({
      status: 404,
      message: 'No active session found',
    });
    vi.mocked(apiClient.post).mockResolvedValue({
      data: {
        sessionId,
        testId,
        startedAt: '2026-12-04T12:00:00Z',
        expiresAt: '2026-12-04T13:00:00Z',
        remainingTime: 3600,
      },
    });
    await expect(testStartService.begin(testId)).resolves.toBe(sessionId);
    expect(apiClient.post).toHaveBeenCalledWith(`/tests/${testId}/start`, {}, undefined);
    vi.mocked(apiClient.post).mockResolvedValue({ data: { sessionId, testId: sessionId } });
    await expect(testStartService.begin(testId)).rejects.toMatchObject({
      code: 'INVALID_TEST_START',
    });
  });
  it('rechecks after a lost start response and recovers the created session on retry', async () => {
    vi.mocked(testSessionsService.resume)
      .mockRejectedValueOnce({ status: 404, message: 'No active session found' })
      .mockResolvedValueOnce({ sessionId } as never);
    vi.mocked(apiClient.post).mockRejectedValue({ status: 504 });
    await expect(testStartService.begin(testId)).rejects.toMatchObject({ status: 504 });
    await expect(testStartService.begin(testId)).resolves.toBe(sessionId);
    expect(apiClient.post).toHaveBeenCalledOnce();
  });
});
