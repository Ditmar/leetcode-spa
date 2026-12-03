import {
  ALLOWED_LANGUAGES,
  ExecutionStatus,
} from '../../../services/submissions/submissionsService.constants';

import type { AllowedLanguage } from '../../../services/submissions/submissionsService.constants';
import type { SubmissionFilters } from '../../../services/submissions/submissionsService.types';

export const SUBMISSIONS_PAGE_LIMIT = 15;

export const SUBMISSION_STATUS_LABELS: Record<ExecutionStatus, string> = {
  [ExecutionStatus.ACCEPTED]: 'Accepted',
  [ExecutionStatus.WRONG_ANSWER]: 'Wrong Answer',
  [ExecutionStatus.TIME_LIMIT_EXCEEDED]: 'Time Limit Exceeded',
  [ExecutionStatus.RUNTIME_ERROR]: 'Runtime Error',
  [ExecutionStatus.COMPILE_ERROR]: 'Compile Error',
  [ExecutionStatus.PENDING]: 'Pending',
  [ExecutionStatus.RUNNING]: 'Running',
};

export const SUBMISSION_STATUS_COLORS: Record<
  ExecutionStatus,
  'success' | 'error' | 'warning' | 'info' | 'default'
> = {
  [ExecutionStatus.ACCEPTED]: 'success',
  [ExecutionStatus.WRONG_ANSWER]: 'error',
  [ExecutionStatus.TIME_LIMIT_EXCEEDED]: 'warning',
  [ExecutionStatus.RUNTIME_ERROR]: 'error',
  [ExecutionStatus.COMPILE_ERROR]: 'error',
  [ExecutionStatus.PENDING]: 'default',
  [ExecutionStatus.RUNNING]: 'info',
};

export const LANGUAGE_LABELS: Record<AllowedLanguage, string> = {
  javascript: 'JavaScript',
  python: 'Python',
  java: 'Java',
  cpp: 'C++',
};

const DRAFT_STORAGE_PREFIX = 'leetcode-spa:editor-draft:';

export interface EditorDraft {
  language: AllowedLanguage;
  code: string;
  submissionId?: string;
}

export function isAllowedLanguage(value: string | null | undefined): value is AllowedLanguage {
  return ALLOWED_LANGUAGES.includes(value as AllowedLanguage);
}

export function isExecutionStatus(value: string | null | undefined): value is ExecutionStatus {
  return Object.values(ExecutionStatus).includes(value as ExecutionStatus);
}

/**
 * Formats an ISO submission timestamp in UTC on SSR and in the user's local timezone after mount.
 */
export function formatSubmissionDateTime(iso: string, useLocalTimeZone = false): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
    ...(useLocalTimeZone ? {} : { timeZone: 'UTC' }),
  }).format(date);
}

/**
 * Parses URL search parameters into validated SubmissionFilters.
 */
export function parseSubmissionFiltersFromSearch(
  search: string | URLSearchParams
): SubmissionFilters {
  const params = typeof search === 'string' ? new URLSearchParams(search) : search;
  const rawProblemId = Number(params.get('problemId'));
  const rawLanguage = params.get('language')?.trim();
  const rawStatus = params.get('status')?.trim();
  const rawPage = Number(params.get('page'));

  const filters: SubmissionFilters = {
    page: Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1,
    limit: SUBMISSIONS_PAGE_LIMIT,
  };

  if (Number.isInteger(rawProblemId) && rawProblemId > 0) {
    filters.problemId = rawProblemId;
  }
  if (isAllowedLanguage(rawLanguage)) {
    filters.language = rawLanguage;
  }
  if (isExecutionStatus(rawStatus)) {
    filters.status = rawStatus;
  }

  return filters;
}

/**
 * Serializes SubmissionFilters into a query string (without leading `?`).
 */
export function buildSubmissionSearchQuery(filters: SubmissionFilters): string {
  const params = new URLSearchParams();
  if (
    filters.problemId !== undefined &&
    Number.isInteger(filters.problemId) &&
    filters.problemId > 0
  ) {
    params.set('problemId', String(filters.problemId));
  }
  if (filters.language) {
    params.set('language', filters.language);
  }
  if (filters.status) {
    params.set('status', filters.status);
  }
  if (filters.page !== undefined && filters.page > 1) {
    params.set('page', String(filters.page));
  }
  return params.toString();
}

/**
 * Persists a submission code snippet in sessionStorage so opening `/problems/[id]`
 * immediately restores the exact code and language.
 */
export function saveEditorDraft(problemId: number, draft: EditorDraft): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(`${DRAFT_STORAGE_PREFIX}${problemId}`, JSON.stringify(draft));
  } catch {
    // Ignore storage quota or private-mode access errors.
  }
}

/**
 * Reads a saved submission draft for `problemId` from sessionStorage, if present.
 */
export function readEditorDraft(problemId: number): EditorDraft | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(`${DRAFT_STORAGE_PREFIX}${problemId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<EditorDraft>;
    if (typeof parsed.code !== 'string' || !isAllowedLanguage(parsed.language)) {
      return null;
    }
    return {
      code: parsed.code,
      language: parsed.language,
      submissionId: typeof parsed.submissionId === 'string' ? parsed.submissionId : undefined,
    };
  } catch {
    return null;
  }
}
