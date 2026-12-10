import { describe, expect, it } from 'vitest';

import { ExecutionStatus } from '../../../services/submissions/submissionsService.constants';

import {
  DEFAULT_SUBMISSIONS_LIMIT,
  DEFAULT_SUBMISSIONS_PAGE,
  hasActiveSubmissionFilters,
  parseSubmissionFiltersFromSearch,
  serializeSubmissionFiltersToSearch,
  toApiSubmissionFilters,
} from './submissionFiltersUrl';

describe('submissionFiltersUrl', () => {
  it('returns defaults for empty or invalid search strings', () => {
    expect(parseSubmissionFiltersFromSearch('')).toEqual({
      page: DEFAULT_SUBMISSIONS_PAGE,
      limit: DEFAULT_SUBMISSIONS_LIMIT,
    });

    expect(
      parseSubmissionFiltersFromSearch(
        '?problemId=-5&language=ruby&status=invalid&page=0&limit=999'
      )
    ).toEqual({
      page: DEFAULT_SUBMISSIONS_PAGE,
      limit: DEFAULT_SUBMISSIONS_LIMIT,
    });
  });

  it('parses valid UUID and numeric problemId, language, status, page, and limit', () => {
    const digitUuid = '550e8400-e29b-41d4-a716-446655440001';
    const letterUuid = 'a1b2c3d4-e5f6-4a7b-8c9d-0123456789ab';

    expect(
      parseSubmissionFiltersFromSearch(
        `?problemId=${digitUuid}&language=python&status=accepted&page=3&limit=20`
      )
    ).toEqual({
      problemId: digitUuid,
      language: 'python',
      status: ExecutionStatus.ACCEPTED,
      page: 3,
      limit: 20,
    });

    expect(parseSubmissionFiltersFromSearch(`?problemId=${letterUuid}`)).toEqual({
      problemId: letterUuid,
      page: DEFAULT_SUBMISSIONS_PAGE,
      limit: DEFAULT_SUBMISSIONS_LIMIT,
    });

    expect(parseSubmissionFiltersFromSearch('?problemId=42')).toEqual({
      problemId: '42',
      page: DEFAULT_SUBMISSIONS_PAGE,
      limit: DEFAULT_SUBMISSIONS_LIMIT,
    });
  });

  it('serializes filters cleanly and omits default page/limit', () => {
    const uuid = '550e8400-e29b-41d4-a716-446655440007';

    expect(
      serializeSubmissionFiltersToSearch({
        page: 1,
        limit: 10,
      })
    ).toBe('');

    expect(
      serializeSubmissionFiltersToSearch({
        problemId: uuid,
        language: 'cpp',
        status: ExecutionStatus.WRONG_ANSWER,
        page: 2,
        limit: 20,
      })
    ).toBe(`?problemId=${uuid}&language=cpp&status=wrong_answer&page=2&limit=20`);
  });

  it('maps URL filters to API filters and detects active filters', () => {
    const uuid = 'a1b2c3d4-e5f6-4a7b-8c9d-0123456789ab';
    const empty = { page: 1, limit: 10 };
    expect(hasActiveSubmissionFilters(empty)).toBe(false);
    expect(toApiSubmissionFilters(empty)).toEqual({ page: 1, limit: 10 });

    const filtered = {
      problemId: uuid,
      language: 'java' as const,
      status: ExecutionStatus.RUNTIME_ERROR,
      page: 2,
      limit: 50,
    };
    expect(hasActiveSubmissionFilters(filtered)).toBe(true);
    expect(toApiSubmissionFilters(filtered)).toEqual(filtered);
  });
});
