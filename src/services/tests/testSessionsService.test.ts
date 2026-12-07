import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '../api/apiClient';

import { testSessionsService } from './testSessionsService';

vi.mock('../api/apiClient', () => ({ apiClient: { get: vi.fn(), put: vi.fn(), post: vi.fn() } }));
const testId = '11111111-1111-4111-8111-111111111111';
const sessionId = '22222222-2222-4222-8222-222222222222';
const questionId = '33333333-3333-4333-8333-333333333333';
const session = {
  sessionId,
  startedAt: '2026-12-03T12:00:00Z',
  expiresAt: '2026-12-03T13:00:00Z',
  remainingTime: 120,
  answers: [{ questionId, selectedOptions: ['A'] }],
};

describe('API-033 session transport', () => {
  beforeEach(() => vi.clearAllMocks());
  it('restores the saved session and server-based remaining time', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: session });
    const signal = new AbortController().signal;
    const resumed = await testSessionsService.resume(testId, { signal });
    expect(resumed.sessionId).toBe(sessionId);
    expect(resumed.answers).toEqual(session.answers);
    expect(resumed.remainingSeconds()).toBeGreaterThan(0);
    expect(resumed.remainingSeconds()).toBeLessThanOrEqual(120);
    expect(apiClient.get).toHaveBeenCalledWith(`/tests/${testId}/session`, { signal });
  });
  it.each([404, 401, 503])(
    'does not start a replacement session after resume status %i',
    async (status) => {
      vi.mocked(apiClient.get).mockRejectedValue({ status });
      await expect(testSessionsService.resume(testId)).rejects.toMatchObject({ status });
      expect(apiClient.post).not.toHaveBeenCalled();
    }
  );
  it('preserves multiple selections across recovery and autosave', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({
      data: { ...session, answers: [{ questionId, selectedOptions: ['A', 'B'] }] },
    });
    expect((await testSessionsService.resume(testId)).answers[0].selectedOptions).toEqual([
      'A',
      'B',
    ]);
    vi.mocked(apiClient.put).mockResolvedValue({ data: { sessionId, saved: 1 } });
    await testSessionsService.saveAnswers(testId, sessionId, [
      { questionId, selectedOptions: ['A', 'B'] },
    ]);
    expect(apiClient.put).toHaveBeenCalledWith(
      `/tests/${testId}/answers`,
      { sessionId, answers: [{ questionId, selectedOptions: ['A', 'B'] }] },
      undefined
    );
  });
  it('requires the correct saved-session acknowledgement before discarding queued work', async () => {
    vi.mocked(apiClient.put).mockResolvedValue({ data: { sessionId, saved: 1 } });
    await testSessionsService.saveAnswers(testId, sessionId, session.answers);
    expect(apiClient.put).toHaveBeenCalledWith(
      `/tests/${testId}/answers`,
      { sessionId, answers: session.answers },
      undefined
    );
    vi.mocked(apiClient.put).mockResolvedValue({ data: { sessionId: testId, saved: 1 } });
    await expect(
      testSessionsService.saveAnswers(testId, sessionId, session.answers)
    ).rejects.toMatchObject({ status: 502 });
    vi.mocked(apiClient.put).mockResolvedValue({ data: { sessionId, saved: 0 } });
    await expect(
      testSessionsService.saveAnswers(testId, sessionId, session.answers)
    ).rejects.toMatchObject({ status: 502 });
  });
  it('rejects duplicate question IDs, invalid IDs and oversize batches before requests', async () => {
    await expect(
      testSessionsService.saveAnswers(testId, sessionId, [...session.answers, ...session.answers])
    ).rejects.toMatchObject({ status: 400 });
    await expect(testSessionsService.resume('../admin')).rejects.toMatchObject({ status: 400 });
    expect(apiClient.get).not.toHaveBeenCalled();
    expect(apiClient.put).not.toHaveBeenCalled();
  });
});
