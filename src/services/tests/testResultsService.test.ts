import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '../api/apiClient';

import { testResultsService } from './testResultsService';

vi.mock('../api/apiClient', () => ({ apiClient: { get: vi.fn() } }));
const id = '11111111-1111-4111-8111-111111111111';
const questionId = '22222222-2222-4222-8222-222222222222';
const data = {
  submissionId: id,
  test: { id, name: 'Arrays' },
  score: 2,
  maxScore: 2,
  submittedAt: '2026-12-04T12:00:00Z',
  questions: [
    {
      id: questionId,
      type: 'MCQ',
      text: 'Pick one',
      points: 2,
      options: [{ id: 'A', text: 'Alpha' }],
      correctAnswer: ['A'],
      answer: { selectedOptions: ['A'], code: null, language: null, isCorrect: true, points: 2 },
    },
  ],
};
describe('owned test result service', () => {
  beforeEach(() => vi.resetAllMocks());
  it('loads by submission ID with the caller cancellation signal', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data });
    const signal = new AbortController().signal;
    await expect(testResultsService.get(id, { signal })).resolves.toEqual(data);
    expect(apiClient.get).toHaveBeenCalledWith(`/tests/results/${id}`, { signal });
  });
  it.each([401, 404, 503])('preserves status %i rather than inventing a result', async (status) => {
    vi.mocked(apiClient.get).mockRejectedValue({ status });
    await expect(testResultsService.get(id)).rejects.toMatchObject({ status });
  });
  it('rejects mismatched identities, excessive points and repeated questions', async () => {
    for (const invalid of [
      { ...data, submissionId: questionId },
      { ...data, score: 3 },
      { ...data, questions: [...data.questions, ...data.questions] },
      {
        ...data,
        questions: [{ ...data.questions[0], answer: { ...data.questions[0].answer, points: 3 } }],
      },
    ]) {
      vi.mocked(apiClient.get).mockResolvedValue({ data: invalid });
      await expect(testResultsService.get(id)).rejects.toMatchObject({
        code: 'INVALID_TEST_RESULT',
      });
    }
  });
  it('rejects an invalid identifier before networking', async () => {
    await expect(testResultsService.get('../users')).rejects.toMatchObject({ status: 400 });
    expect(apiClient.get).not.toHaveBeenCalled();
  });
});
