import { z } from 'zod';

import { apiClient } from '../api/apiClient';

import { testSessionsService } from './testSessionsService';

import type { RequestConfig } from '../api/apiClient';

const uuid = z.string().uuid();
const startedSchema = z
  .object({
    sessionId: uuid,
    testId: uuid,
    startedAt: z.string().datetime({ offset: true }),
    expiresAt: z.string().datetime({ offset: true }),
    remainingTime: z.number().int().nonnegative(),
  })
  .refine((data) => Date.parse(data.expiresAt) > Date.parse(data.startedAt));

export const testStartService = {
  async inspect(testId: string, config?: RequestConfig): Promise<{ sessionId: string } | null> {
    uuid.parse(testId);
    try {
      const session = await testSessionsService.resume(testId, config);
      return { sessionId: session.sessionId };
    } catch (error) {
      // Exact API-033 #144 legacy discriminator, not an arbitrary 404 fallback.
      // Missing routes, auth errors and network failures must never permit start.
      if (
        typeof error === 'object' &&
        error !== null &&
        'status' in error &&
        error.status === 404 &&
        'message' in error &&
        error.message === 'No active session found'
      )
        return null;
      throw error;
    }
  },

  /** Call only after explicit user confirmation. Recheck before any mutation. */
  async begin(testId: string, config?: RequestConfig): Promise<string> {
    const current = await testStartService.inspect(testId, config);
    if (current) return current.sessionId;
    const response = await apiClient.post<unknown>(
      `/tests/${encodeURIComponent(testId)}/start`,
      {},
      config
    );
    const parsed = startedSchema.safeParse(response.data);
    if (!parsed.success || parsed.data.testId !== testId)
      throw {
        status: 502,
        code: 'INVALID_TEST_START',
        message: 'Start was not confirmed. Recover the session before trying again.',
      };
    return parsed.data.sessionId;
  },
};
