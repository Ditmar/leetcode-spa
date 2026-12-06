import type { SupportedLanguage } from './shared';

const PREFIX = 'leetcode:draft';

export const getDraftKey = (problemId: string, language: SupportedLanguage): string =>
  `${PREFIX}:${problemId}:${language}`;

export const loadDraft = (problemId: string, language: SupportedLanguage): string | null => {
  try {
    return window.localStorage.getItem(getDraftKey(problemId, language));
  } catch {
    return null;
  }
};

export const saveDraft = (
  problemId: string,
  language: SupportedLanguage,
  code: string
): boolean => {
  try {
    window.localStorage.setItem(getDraftKey(problemId, language), code);
    return true;
  } catch {
    return false;
  }
};

export const clearDraft = (problemId: string, language: SupportedLanguage): void => {
  try {
    window.localStorage.removeItem(getDraftKey(problemId, language));
  } catch {
    // Storage may be unavailable; clearing a local draft is best effort.
  }
};
