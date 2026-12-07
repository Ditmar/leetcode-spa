import { z } from 'zod';

import { apiClient } from '../api/apiClient';

import type { RequestConfig } from '../api/apiClient';

const uuid = z.string().uuid();
const difficulty = z.enum(['EASY', 'MEDIUM', 'HARD']);
const testSchema = z.object({
  id: uuid,
  name: z.string(),
  description: z.string(),
  company: z
    .object({
      id: uuid.or(z.literal('')),
      name: z.string(),
      logo: z.string().nullable().optional(),
    })
    .nullable(),
  difficulty,
  duration: z.number().int().positive(),
  totalQuestions: z.number().int().nonnegative(),
});
const paginationSchema = z.object({
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  totalPages: z.number().int().nonnegative(),
});
export type CompanyTest = z.infer<typeof testSchema>;
export interface TestFilters {
  search?: string;
  companyId?: string;
  difficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  page?: number;
  limit?: number;
}

function invalidResponse(): never {
  throw {
    status: 502,
    code: 'INVALID_TEST_RESPONSE',
    message: 'The tests service returned an invalid response.',
  };
}

function idPath(id: string): string {
  if (!uuid.safeParse(id).success)
    throw { status: 400, code: 'VALIDATION_ERROR', message: 'Invalid test ID.' };
  return `/tests/${encodeURIComponent(id)}`;
}

export const testsService = {
  async list(filters: TestFilters = {}, config?: RequestConfig) {
    const parsed = z
      .object({
        search: z.string().trim().max(200).optional(),
        companyId: uuid.optional(),
        difficulty: difficulty.optional(),
        page: z.number().int().min(1).max(100000).default(1),
        limit: z.number().int().min(1).max(100).default(10),
      })
      .safeParse(filters);
    if (!parsed.success)
      throw { status: 400, code: 'VALIDATION_ERROR', message: 'Invalid test filters.' };
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(parsed.data))
      if (value !== undefined && value !== '') query.set(key, String(value));
    const response: unknown = await apiClient.get<unknown>(`/tests?${query}`, config);
    // The current API exposes {data,pagination}; ADR-003 will use {data,meta}.
    const result = z
      .object({
        data: z.array(testSchema),
        pagination: paginationSchema,
        companies: z.array(z.object({ id: uuid, name: z.string() })),
      })
      .safeParse(response);
    if (!result.success) invalidResponse();
    return result.data;
  },
  async detail(id: string, config?: RequestConfig): Promise<CompanyTest> {
    const response = await apiClient.get<unknown>(idPath(id), config);
    const result = testSchema.safeParse(response.data);
    if (!result.success) invalidResponse();
    return result.data;
  },
};
