import { z } from 'zod';

import { apiClient } from '../api/apiClient';

import { createSessionClock } from './sessionClock';

import type { RequestConfig } from '../api/apiClient';

const uuid = z.string().uuid();
// Unified API-033/API-015 session contract uses arrays for every answer.
const legacyAnswer = z
  .object({
    questionId: uuid,
    selectedOptions: z.array(z.string().min(1).max(500)).max(100).default([]),
    code: z.string().max(50000).optional(),
    language: z.string().max(50).optional(),
  })
  .strict();
export type SessionAnswer = z.infer<typeof legacyAnswer>;
const sessionSchema = z
  .object({
    sessionId: uuid,
    startedAt: z.string().datetime({ offset: true }),
    expiresAt: z.string().datetime({ offset: true }),
    remainingTime: z.number().int().nonnegative(),
    completedSubmissionId: uuid.optional(),
    answers: z.array(legacyAnswer).max(100),
  })
  .refine((session) => Date.parse(session.expiresAt) > Date.parse(session.startedAt));

function validateId(value: string): string {
  if (!uuid.safeParse(value).success)
    throw { status: 400, code: 'VALIDATION_ERROR', message: 'Invalid test session identifier.' };
  return encodeURIComponent(value);
}
function badResponse(): never {
  throw {
    status: 502,
    code: 'INVALID_TEST_SESSION_RESPONSE',
    message: 'The test session format is not compatible.',
  };
}

export const testSessionsService = {
  async resume(testId: string, config?: RequestConfig, expectedSessionId?: string) {
    const path = `/tests/${validateId(testId)}/session${expectedSessionId ? `?sessionId=${validateId(expectedSessionId)}` : ''}`;
    const started = performance.now();
    // Every error, including 404, propagates. A missing endpoint or failed
    // resume must never trigger an automatic POST /start replacement session.
    const response = await apiClient.get<unknown>(path, config);
    const received = performance.now();
    const result = sessionSchema.safeParse(response.data);
    if (!result.success) badResponse();
    const ids = result.data.answers.map((answer) => answer.questionId);
    if (new Set(ids).size !== ids.length) badResponse();
    return {
      ...result.data,
      remainingSeconds: createSessionClock(result.data.remainingTime, started, received),
    };
  },

  async saveAnswers(
    testId: string,
    sessionId: string,
    answers: SessionAnswer[],
    config?: RequestConfig
  ): Promise<void> {
    const path = `/tests/${validateId(testId)}/answers`;
    validateId(sessionId);
    const parsed = z.array(legacyAnswer).min(1).max(100).safeParse(answers);
    if (
      !parsed.success ||
      new Set(answers.map((answer) => answer.questionId)).size !== answers.length
    )
      throw { status: 400, code: 'VALIDATION_ERROR', message: 'Invalid or incompatible answers.' };
    const body = { sessionId, answers: parsed.data };
    if (new TextEncoder().encode(JSON.stringify(body)).byteLength > 512 * 1024)
      throw { status: 413, code: 'PAYLOAD_TOO_LARGE', message: 'Answer batch is too large.' };
    const response = await apiClient.put<unknown>(path, body, config);
    const saved = z
      .object({ sessionId: uuid, saved: z.number().int().nonnegative() })
      .safeParse(response.data);
    if (!saved.success || saved.data.sessionId !== sessionId || saved.data.saved !== answers.length)
      badResponse();
  },
};
