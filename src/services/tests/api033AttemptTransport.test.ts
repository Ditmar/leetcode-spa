import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '../api/apiClient';

import { createApi033AttemptTransport, toApi033Answers } from './api033AttemptTransport';
import { testSessionsService } from './testSessionsService';

vi.mock('../api/apiClient', () => ({ apiClient: { get: vi.fn(), post: vi.fn() } }));
vi.mock('./testSessionsService', () => ({
  testSessionsService: { resume: vi.fn(), saveAnswers: vi.fn() },
}));
const testId = '11111111-1111-4111-8111-111111111111';
const sessionId = '22222222-2222-4222-8222-222222222222';
const questionId = '33333333-3333-4333-8333-333333333333';
const expiresAt = '2026-12-04T12:00:00Z';
const questionResponse = {
  sessionId,
  testId,
  expiresAt,
  remainingTime: 60,
  totalQuestions: 1,
  questions: [
    {
      id: questionId,
      type: 'MCQ',
      selectionMode: 'SINGLE',
      text: 'Pick one',
      options: [{ id: 'A', text: 'Alpha' }],
    },
  ],
};
const transport = createApi033AttemptTransport(testId);
const signal = new AbortController().signal;
describe('API-033 attempt bridge', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(testSessionsService.resume).mockResolvedValue({
      sessionId,
      expiresAt,
      startedAt: '2026-12-04T11:00:00Z',
      remainingTime: 60,
      remainingSeconds: () => 60,
      answers: [{ questionId, selectedOptions: ['A'] }],
    });
  });
  it('recovers the same session and maps public questions and stored answers', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: questionResponse });
    const loaded = await transport.resume(signal);
    expect(loaded.id).toBe(sessionId);
    expect(loaded.questions[0]).toMatchObject({
      id: questionId,
      type: 'single',
      options: [{ id: 'A', label: 'Alpha' }],
    });
    expect(loaded.answers).toEqual([{ questionId, selectedOptions: ['A'] }]);
    expect(apiClient.get).toHaveBeenCalledWith(
      `/tests/${testId}/questions?sessionId=${sessionId}`,
      { signal }
    );
  });
  it('reopens a finalized session from the persisted result without fetching editable questions', async () => {
    vi.mocked(testSessionsService.resume).mockResolvedValue({
      sessionId,
      expiresAt,
      startedAt: '2026-12-04T11:00:00Z',
      remainingTime: 0,
      remainingSeconds: () => 0,
      answers: [],
      completedSubmissionId: questionId,
    });
    vi.mocked(apiClient.get).mockResolvedValue({
      data: {
        submissionId: questionId,
        test: { id: testId, name: 'Saved exam' },
        score: 1,
        maxScore: 1,
        submittedAt: '2026-12-04T12:00:00Z',
        questions: [
          {
            id: questionId,
            type: 'MCQ',
            text: 'Pick one',
            points: 1,
            answer: {
              selectedOptions: ['A'],
              code: null,
              language: null,
              isCorrect: true,
              points: 1,
            },
          },
        ],
      },
    });
    expect((await transport.resume(signal)).completed).toMatchObject({
      submissionId: questionId,
      score: 1,
      passed: true,
      breakdown: { correct: 1, incorrect: 0, total: 1 },
    });
    expect(apiClient.get).toHaveBeenCalledExactlyOnceWith(`/tests/results/${questionId}`, {
      signal,
    });
    expect(apiClient.post).not.toHaveBeenCalled();
  });
  it('refuses mismatched sessions and preserves multiple selections', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({
      data: { ...questionResponse, sessionId: testId },
    });
    await expect(transport.resume(signal)).rejects.toMatchObject({
      code: 'INCOMPATIBLE_TEST_CONTRACT',
    });
    vi.mocked(apiClient.get).mockResolvedValue({
      data: {
        ...questionResponse,
        questions: [{ ...questionResponse.questions[0], selectionMode: 'MULTIPLE' }],
      },
    });
    expect((await transport.resume(signal)).questions[0].type).toBe('multiple');
    expect(
      toApi033Answers([{ questionId, selectedOptions: ['A', 'B'] }])[0].selectedOptions
    ).toEqual(['A', 'B']);
  });
  it('propagates recovery failure without trying to fetch questions or start another session', async () => {
    vi.mocked(testSessionsService.resume).mockRejectedValue({ status: 404 });
    await expect(transport.resume(signal)).rejects.toMatchObject({ status: 404 });
    expect(apiClient.get).not.toHaveBeenCalled();
    expect(apiClient.post).not.toHaveBeenCalled();
  });
  it('refuses switching from a URL-bound session to a different active session', async () => {
    const bound = createApi033AttemptTransport(testId, questionId);
    await expect(bound.resume(signal)).rejects.toMatchObject({
      code: 'INCOMPATIBLE_TEST_CONTRACT',
    });
    expect(apiClient.get).not.toHaveBeenCalled();
  });
  it('saves a single-choice selection with the current exact API format', async () => {
    await transport.save(sessionId, [{ questionId, selectedOptions: ['A'] }], signal);
    expect(testSessionsService.saveAnswers).toHaveBeenCalledWith(
      testId,
      sessionId,
      [{ questionId, selectedOptions: ['A'] }],
      { signal }
    );
  });
  it('uses the returned score and rejects inconsistent success responses', async () => {
    const result = {
      submissionId: questionId,
      score: 1,
      maxScore: 2,
      percentage: 50,
      passed: false,
      breakdown: { correct: 1, incorrect: 1, total: 2 },
    };
    vi.mocked(apiClient.post).mockResolvedValue({ data: result });
    await expect(transport.submit(sessionId, [], signal)).resolves.toEqual(result);
    expect(apiClient.post).toHaveBeenCalledWith(
      `/tests/${testId}/submit`,
      { sessionId, answers: [] },
      { signal }
    );
    vi.mocked(apiClient.post).mockResolvedValue({ data: { ...result, percentage: 100 } });
    await expect(transport.submit(sessionId, [], signal)).rejects.toMatchObject({
      code: 'INCOMPATIBLE_TEST_CONTRACT',
    });
  });
});
