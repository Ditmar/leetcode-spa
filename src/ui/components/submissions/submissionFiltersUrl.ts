import {
  ALLOWED_LANGUAGES,
  ExecutionStatus,
  type AllowedLanguage,
} from '../../../services/submissions/submissionsService.constants';

import type { SubmissionFilters } from '../../../services/submissions/submissionsService.types';

export const DEFAULT_SUBMISSIONS_PAGE = 1;
export const DEFAULT_SUBMISSIONS_LIMIT = 10;
export const SUBMISSIONS_LIMIT_OPTIONS = [10, 20, 50] as const;

export interface SubmissionUrlFilters {
  problemId?: string;
  language?: AllowedLanguage;
  status?: ExecutionStatus;
  page: number;
  limit: number;
}

const VALID_STATUS_SET = new Set<string>(Object.values(ExecutionStatus));
const VALID_LANGUAGE_SET = new Set<string>(ALLOWED_LANGUAGES);
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const POSITIVE_INT_PATTERN = /^[1-9]\d*$/;

function parsePositiveInt(raw: string | null): number | undefined {
  if (!raw || !/^\d+$/.test(raw.trim())) {
    return undefined;
  }
  const parsed = Number.parseInt(raw.trim(), 10);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined;
}

function parseProblemId(raw: string | null): string | undefined {
  if (!raw) {
    return undefined;
  }
  const trimmed = raw.trim();
  if (UUID_PATTERN.test(trimmed) || POSITIVE_INT_PATTERN.test(trimmed)) {
    return trimmed;
  }
  return undefined;
}

export function parseSubmissionFiltersFromSearch(search: string): SubmissionUrlFilters {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);

  const problemId = parseProblemId(params.get('problemId'));

  const rawLanguage = params.get('language')?.trim();
  const language =
    rawLanguage && VALID_LANGUAGE_SET.has(rawLanguage)
      ? (rawLanguage as AllowedLanguage)
      : undefined;

  const rawStatus = params.get('status')?.trim();
  const status =
    rawStatus && VALID_STATUS_SET.has(rawStatus) ? (rawStatus as ExecutionStatus) : undefined;

  const page = parsePositiveInt(params.get('page')) ?? DEFAULT_SUBMISSIONS_PAGE;

  const rawLimit = parsePositiveInt(params.get('limit') ?? params.get('pageSize'));
  const limit =
    rawLimit && (SUBMISSIONS_LIMIT_OPTIONS as readonly number[]).includes(rawLimit)
      ? rawLimit
      : DEFAULT_SUBMISSIONS_LIMIT;

  return {
    ...(problemId !== undefined ? { problemId } : {}),
    ...(language !== undefined ? { language } : {}),
    ...(status !== undefined ? { status } : {}),
    page,
    limit,
  };
}

export function serializeSubmissionFiltersToSearch(filters: SubmissionUrlFilters): string {
  const params = new URLSearchParams();

  if (filters.problemId && filters.problemId.trim().length > 0) {
    params.set('problemId', filters.problemId.trim());
  }
  if (filters.language) {
    params.set('language', filters.language);
  }
  if (filters.status) {
    params.set('status', filters.status);
  }
  if (filters.page > DEFAULT_SUBMISSIONS_PAGE) {
    params.set('page', String(filters.page));
  }
  if (filters.limit !== DEFAULT_SUBMISSIONS_LIMIT) {
    params.set('limit', String(filters.limit));
  }

  const query = params.toString();
  return query ? `?${query}` : '';
}

export function toApiSubmissionFilters(filters: SubmissionUrlFilters): SubmissionFilters {
  return {
    page: filters.page,
    limit: filters.limit,
    ...(filters.problemId !== undefined && filters.problemId.trim().length > 0
      ? { problemId: filters.problemId.trim() }
      : {}),
    ...(filters.language !== undefined ? { language: filters.language } : {}),
    ...(filters.status !== undefined ? { status: filters.status } : {}),
  };
}

export function hasActiveSubmissionFilters(filters: SubmissionUrlFilters): boolean {
  return (
    filters.problemId !== undefined ||
    filters.language !== undefined ||
    filters.status !== undefined
  );
}
