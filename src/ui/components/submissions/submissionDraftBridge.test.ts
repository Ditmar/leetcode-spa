import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  buildOpenInEditorUrl,
  getSubmissionDraftKey,
  loadSubmissionDraft,
  parseOpenInEditorParams,
  saveSubmissionDraft,
} from './submissionDraftBridge';

describe('submissionDraftBridge', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('saves and loads drafts using the shared leetcode:draft key convention', () => {
    expect(getSubmissionDraftKey(12, 'python')).toBe('leetcode:draft:12:python');

    expect(saveSubmissionDraft(12, 'python', 'def solve():\n    return 42')).toBe(true);
    expect(loadSubmissionDraft(12, 'python')).toBe('def solve():\n    return 42');
    expect(loadSubmissionDraft(12, 'javascript')).toBeNull();
  });

  it('handles localStorage errors gracefully without throwing', () => {
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    const getItemSpy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });

    expect(saveSubmissionDraft(1, 'javascript', 'return 1;')).toBe(false);
    expect(loadSubmissionDraft(1, 'javascript')).toBeNull();

    setItemSpy.mockRestore();
    getItemSpy.mockRestore();
  });

  it('builds and parses Open in editor URLs', () => {
    const url = buildOpenInEditorUrl({
      problemId: 5,
      submissionId: 'sub_abc',
      language: 'cpp',
    });

    expect(url).toBe('/problems/5?submissionId=sub_abc&language=cpp');
    expect(parseOpenInEditorParams('?submissionId=sub_abc&language=cpp')).toEqual({
      submissionId: 'sub_abc',
      language: 'cpp',
    });
    expect(parseOpenInEditorParams('?submissionId=sub_1&language=ruby')).toEqual({
      submissionId: 'sub_1',
    });
  });
});
