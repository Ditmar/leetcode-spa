import { z } from 'zod';

import { apiClient } from '../api/apiClient';

import { createSessionClock } from './sessionClock';
import { testResultsService } from './testResultsService';
import { testSessionsService } from './testSessionsService';

import type { AttemptAnswer, AttemptTransport } from './testAttempt.types';
import type { SessionAnswer } from './testSessionsService';

const uuid = z.string().uuid();
const questionSchema = z.object({
  id: uuid,
  type: z.enum(['MCQ', 'PROGRAMMING']),
  text: z.string(),
  selectionMode: z.enum(['SINGLE', 'MULTIPLE']).nullish(),
  options: z
    .array(z.object({ id: z.string().min(1).max(500), text: z.string() }))
    .max(100)
    .optional(),
  programmingData: z.object({ starterCode: z.string().nullable() }).optional(),
});
const questionsSchema = z.object({
  sessionId: uuid,
  testId: uuid,
  expiresAt: z.string().datetime({ offset: true }),
  remainingTime: z.number().int().nonnegative(),
  totalQuestions: z.number().int().min(1).max(100),
  questions: z.array(questionSchema).min(1).max(100),
});
const resultSchema = z.object({
  submissionId: uuid,
  score: z.number().finite().nonnegative(),
  maxScore: z.number().finite().nonnegative(),
  percentage: z.number().min(0).max(100),
  passed: z.boolean(),
  breakdown: z.object({
    correct: z.number().int().nonnegative(),
    incorrect: z.number().int().nonnegative(),
    total: z.number().int().min(1).max(100),
  }),
});
function incompatible(): never {
  throw {
    status: 502,
    code: 'INCOMPATIBLE_TEST_CONTRACT',
    message: 'The server test format is not compatible.',
  };
}

/** Unified API-033/API-015 transport; selections remain arrays end to end. */
export function toApi033Answers(answers: AttemptAnswer[]): SessionAnswer[] {
  return answers.map((answer) => {
    if (answer.selectedOptions?.length && answer.code !== undefined) incompatible();
    return {
      questionId: answer.questionId,
      selectedOptions: answer.selectedOptions ?? [],
      code: answer.code,
      language: answer.language,
    };
  });
}

export function createApi033AttemptTransport(
  testId: string,
  expectedSessionId?: string
): AttemptTransport {
  const id = uuid.parse(testId);
  return {
    async resume(signal) {
      const session = await testSessionsService.resume(id, { signal }, expectedSessionId);
      if (expectedSessionId && session.sessionId !== expectedSessionId) incompatible();
      if (session.completedSubmissionId) {
        const result = await testResultsService.get(session.completedSubmissionId, { signal });
        const percentage = result.maxScore > 0 ? (result.score / result.maxScore) * 100 : 0;
        const correct = result.questions.filter((question) => question.answer?.isCorrect).length;
        return {
          id: session.sessionId,
          questions: [],
          answers: [],
          remainingSeconds: () => 0,
          completed: {
            submissionId: result.submissionId,
            score: result.score,
            maxScore: result.maxScore,
            percentage,
            passed: percentage >= 70,
            breakdown: {
              correct,
              incorrect: result.questions.length - correct,
              total: result.questions.length,
            },
          },
        };
      }
      const started = performance.now();
      const response = await apiClient.get<unknown>(
        `/tests/${id}/questions?sessionId=${encodeURIComponent(session.sessionId)}`,
        { signal }
      );
      const received = performance.now();
      const parsed = questionsSchema.safeParse(response.data);
      if (!parsed.success) incompatible();
      const data = parsed.data;
      if (
        data.sessionId !== session.sessionId ||
        data.testId !== id ||
        Date.parse(data.expiresAt) !== Date.parse(session.expiresAt) ||
        data.totalQuestions !== data.questions.length ||
        new Set(data.questions.map((q) => q.id)).size !== data.questions.length
      )
        incompatible();
      for (const question of data.questions) {
        if (
          question.type === 'MCQ' &&
          (!question.selectionMode ||
            !question.options?.length ||
            new Set(question.options.map((o) => o.id)).size !== question.options.length)
        )
          incompatible();
      }
      return {
        id: session.sessionId,
        questions: data.questions.map((q) => ({
          id: q.id,
          prompt: q.text,
          type:
            q.type === 'PROGRAMMING'
              ? ('programming' as const)
              : q.selectionMode === 'MULTIPLE'
                ? ('multiple' as const)
                : ('single' as const),
          options: (q.options ?? []).map((o) => ({ id: o.id, label: o.text })),
          starterCode: q.programmingData?.starterCode ?? undefined,
        })),
        answers: session.answers.map((a) => ({
          questionId: a.questionId,
          selectedOptions: a.selectedOptions,
          code: a.code,
          language: a.language,
        })),
        remainingSeconds: createSessionClock(data.remainingTime, started, received),
      };
    },
    save: (sessionId, answers, signal) =>
      testSessionsService.saveAnswers(id, sessionId, toApi033Answers(answers), { signal }),
    async submit(sessionId, answers, signal) {
      uuid.parse(sessionId);
      const converted = toApi033Answers(answers);
      // Reuse the exact answer validator without calling the save endpoint.
      const batch = z
        .array(
          z
            .object({
              questionId: uuid,
              selectedOptions: z.array(z.string().min(1).max(500)).max(100),
              code: z.string().max(50000).optional(),
              language: z.string().max(50).optional(),
            })
            .strict()
        )
        .max(100)
        .parse(converted);
      if (new Set(batch.map((a) => a.questionId)).size !== batch.length) incompatible();
      const body = { sessionId, answers: batch };
      if (new TextEncoder().encode(JSON.stringify(body)).byteLength > 512 * 1024)
        throw { status: 413, message: 'Answer batch is too large.' };
      const response = await apiClient.post<unknown>(`/tests/${id}/submit`, body, { signal });
      const parsed = resultSchema.safeParse(response.data);
      if (!parsed.success) incompatible();
      const result = parsed.data;
      if (
        result.score > result.maxScore ||
        result.breakdown.correct + result.breakdown.incorrect !== result.breakdown.total
      )
        incompatible();
      const expected = result.maxScore > 0 ? (result.score / result.maxScore) * 100 : 0;
      if (Math.abs(expected - result.percentage) > 0.000001) incompatible();
      return result;
    },
  };
}
