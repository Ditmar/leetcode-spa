import { useCallback, useState } from 'react';
import { clearDraft, loadDraft, saveDraft } from './draftStorage';
import type { SupportedLanguage } from './shared';

interface DraftState {
  key: string;
  code: string;
  saveFailed: boolean;
}

export const useCodeDraft = (
  problemId: string,
  language: SupportedLanguage,
  starterCode: string,
) => {
  const key = `${problemId}:${language}`;
  const [state, setState] = useState<DraftState>(() => ({
    key,
    code: loadDraft(problemId, language) ?? starterCode,
    saveFailed: false,
  }));

  let current = state;
  if (state.key !== key) {
    current = { key, code: loadDraft(problemId, language) ?? starterCode, saveFailed: false };
    setState(current);
  }

  const setCode = useCallback(
    (next: string) => {
      const saved = saveDraft(problemId, language, next);
      setState({ key, code: next, saveFailed: !saved });
    },
    [problemId, language, key],
  );

  const reset = useCallback(() => {
    clearDraft(problemId, language);
    setState({ key, code: starterCode, saveFailed: false });
  }, [problemId, language, key, starterCode]);

  return {
    code: current.code,
    setCode,
    reset,
    saveFailed: current.saveFailed,
    isModified: current.code !== starterCode,
  };
};
