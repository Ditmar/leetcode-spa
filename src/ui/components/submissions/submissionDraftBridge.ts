import {
  ALLOWED_LANGUAGES,
  type AllowedLanguage,
} from '../../../services/submissions/submissionsService.constants';

const DRAFT_STORAGE_PREFIX = 'leetcode:draft';

export function getSubmissionDraftKey(
  problemId: number | string,
  language: AllowedLanguage
): string {
  return `${DRAFT_STORAGE_PREFIX}:${problemId}:${language}`;
}

export function saveSubmissionDraft(
  problemId: number | string,
  language: AllowedLanguage,
  code: string
): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(getSubmissionDraftKey(problemId, language), code);
    return true;
  } catch {
    return false;
  }
}

export function loadSubmissionDraft(
  problemId: number | string,
  language: AllowedLanguage
): string | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    return window.localStorage.getItem(getSubmissionDraftKey(problemId, language));
  } catch {
    return null;
  }
}

export function buildOpenInEditorUrl(params: {
  problemId: string | number;
  submissionId: string;
  language: AllowedLanguage;
}): string {
  const search = new URLSearchParams({
    submissionId: params.submissionId,
    language: params.language,
  });
  return `/problems/${encodeURIComponent(String(params.problemId))}?${search.toString()}`;
}

export function parseOpenInEditorParams(search: string): {
  submissionId?: string;
  language?: AllowedLanguage;
} {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const rawSubmissionId = params.get('submissionId')?.trim();
  const rawLanguage = params.get('language')?.trim();

  const language =
    rawLanguage && (ALLOWED_LANGUAGES as readonly string[]).includes(rawLanguage)
      ? (rawLanguage as AllowedLanguage)
      : undefined;

  return {
    ...(rawSubmissionId ? { submissionId: rawSubmissionId } : {}),
    ...(language ? { language } : {}),
  };
}
