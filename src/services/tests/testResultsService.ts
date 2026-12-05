import { z } from 'zod';

import { apiClient } from '../api/apiClient';

import type { RequestConfig } from '../api/apiClient';

const uuid = z.string().uuid();
const points = z.number().finite().nonnegative();
const option = z.object({ id: z.string(), text: z.string() });
const question = z.object({
  id: uuid,
  type: z.enum(['MCQ', 'PROGRAMMING']),
  text: z.string(),
  points,
  options: z.array(option).max(100).optional(),
  correctAnswer: z.array(z.string()).max(100).optional(),
  answer: z
    .object({
      selectedOptions: z.array(z.string()).max(100),
      code: z.string().nullable(),
      language: z.string().nullable(),
      isCorrect: z.boolean().nullable(),
      points: points.nullable(),
    })
    .nullable(),
});
const resultSchema = z.object({
  submissionId: uuid,
  test: z.object({ id: uuid, name: z.string() }),
  score: points,
  maxScore: points,
  submittedAt: z.string().datetime({ offset: true }),
  questions: z.array(question).min(1).max(100),
});
export type TestResult = z.infer<typeof resultSchema>;

export const testResultsService = {
  async get(submissionId: string, config?: RequestConfig): Promise<TestResult> {
    if (!uuid.safeParse(submissionId).success)
      throw { status: 400, code: 'VALIDATION_ERROR', message: 'Invalid submission identifier.' };
    // Ownership is enforced by API-033. Never request a user ID from the browser.
    const response = await apiClient.get<unknown>(
      `/tests/results/${encodeURIComponent(submissionId)}`,
      config
    );
    const parsed = resultSchema.safeParse(response.data);
    if (!parsed.success)
      throw {
        status: 502,
        code: 'INVALID_TEST_RESULT',
        message: 'The test result format is not compatible.',
      };
    const result = parsed.data;
    if (
      result.submissionId !== submissionId ||
      result.score > result.maxScore ||
      new Set(result.questions.map((q) => q.id)).size !== result.questions.length ||
      result.questions.some(
        (q) =>
          q.answer?.points !== null && q.answer?.points !== undefined && q.answer.points > q.points
      )
    )
      throw {
        status: 502,
        code: 'INVALID_TEST_RESULT',
        message: 'The test result is inconsistent.',
      };
    return result;
  },
};
