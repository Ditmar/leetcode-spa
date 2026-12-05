// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';

import { clearDraft, getDraftKey, loadDraft, saveDraft } from './draftStorage';

describe('draftStorage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('guarda y carga un borrador por problema y lenguaje', () => {
    expect(saveDraft('1', 'python', 'print(1)')).toBe(true);
    expect(loadDraft('1', 'python')).toBe('print(1)');
    expect(loadDraft('1', 'java')).toBeNull();
    expect(loadDraft('2', 'python')).toBeNull();
  });

  it('clearDraft elimina el borrador', () => {
    saveDraft('1', 'cpp', 'int main(){}');
    clearDraft('1', 'cpp');
    expect(localStorage.getItem(getDraftKey('1', 'cpp'))).toBeNull();
  });

  it('no lanza si localStorage falla', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    expect(saveDraft('1', 'java', 'x')).toBe(false);
    expect(loadDraft('1', 'java')).toBeNull();
  });
});
