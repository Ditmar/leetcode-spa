// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

import { AutosaveQueue } from './autosaveQueue';

interface Answer {
  questionId: string;
  selectedOptions: string[];
}
const deferred = () => {
  let resolve!: () => void;
  const promise = new Promise<void>((done) => {
    resolve = done;
  });
  return { promise, resolve };
};

describe('serialized answer autosave', () => {
  it('deduplicates a re-entrant flush from the transport', async () => {
    let nested: Promise<void> | undefined;
    const queue = new AutosaveQueue<Answer>(async () => {
      nested = queue.flush();
    });
    queue.update({ questionId: 'one', selectedOptions: ['A'] });
    const flushing = queue.flush();
    await flushing;
    expect(nested).toBe(flushing);
  });
  it('coalesces repeated edits before sending without mutating caller data', async () => {
    const save = vi.fn<(answers: Answer[]) => Promise<void>>().mockResolvedValue(undefined);
    const queue = new AutosaveQueue(save);
    const value = { questionId: 'one', selectedOptions: ['A'] };
    queue.update(value);
    value.selectedOptions.push('B');
    queue.update({ questionId: 'one', selectedOptions: ['C'] });
    await queue.flush();
    expect(save).toHaveBeenCalledExactlyOnceWith([{ questionId: 'one', selectedOptions: ['C'] }]);
    expect(queue.pendingCount).toBe(0);
  });
  it('keeps an edit made during an in-flight save and sends it afterwards', async () => {
    const first = deferred();
    const save = vi
      .fn<(answers: Answer[]) => Promise<void>>()
      .mockReturnValueOnce(first.promise)
      .mockResolvedValue(undefined);
    const queue = new AutosaveQueue(save);
    queue.update({ questionId: 'one', selectedOptions: ['A'] });
    const sending = queue.flush();
    await Promise.resolve();
    queue.update({ questionId: 'one', selectedOptions: ['B'] });
    expect(queue.flush()).toBe(sending);
    expect(save).toHaveBeenCalledTimes(1);
    first.resolve();
    await sending;
    expect(save).toHaveBeenNthCalledWith(2, [{ questionId: 'one', selectedOptions: ['B'] }]);
    expect(queue.pendingCount).toBe(0);
  });
  it('retains failed answers for an explicit retry, including transport mutations', async () => {
    const save = vi.fn<(answers: Answer[]) => Promise<void>>(async (answers) => {
      answers[0]!.selectedOptions.push('MUTATION');
      throw new Error('offline');
    });
    const queue = new AutosaveQueue(save);
    queue.update({ questionId: 'one', selectedOptions: ['A'] });
    await expect(queue.flush()).rejects.toThrow('offline');
    expect(queue.pendingCount).toBe(1);
    save.mockResolvedValue(undefined);
    await queue.flush();
    expect(save).toHaveBeenLastCalledWith([{ questionId: 'one', selectedOptions: ['A'] }]);
  });
  it('chunks at 100 answers without parallel requests', async () => {
    const save = vi.fn<(answers: Answer[]) => Promise<void>>().mockResolvedValue(undefined);
    const queue = new AutosaveQueue(save);
    for (let index = 0; index < 101; index++)
      queue.update({ questionId: String(index), selectedOptions: ['A'] });
    await queue.flush();
    expect(save.mock.calls.map(([answers]) => answers.length)).toEqual([100, 1]);
  });
  it('chunks by UTF-8 size and refuses a single oversized answer', async () => {
    const save = vi.fn<(answers: Answer[]) => Promise<void>>().mockResolvedValue(undefined);
    const queue = new AutosaveQueue(save, 128);
    for (const questionId of ['one', 'two', 'three'])
      queue.update({ questionId, selectedOptions: ['€'.repeat(15)] });
    await queue.flush();
    for (const [answers] of save.mock.calls)
      expect(new TextEncoder().encode(JSON.stringify(answers)).byteLength).toBeLessThanOrEqual(128);
    expect(() => queue.update({ questionId: 'huge', selectedOptions: ['x'.repeat(500)] })).toThrow(
      'size limit'
    );
  });
  it('does not resend acknowledged answers when a later chunk fails', async () => {
    const save = vi
      .fn<(answers: Answer[]) => Promise<void>>()
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue(undefined);
    const queue = new AutosaveQueue(save, 128);
    queue.update({ questionId: 'one', selectedOptions: ['€'.repeat(15)] });
    queue.update({ questionId: 'two', selectedOptions: ['€'.repeat(15)] });
    await expect(queue.flush()).rejects.toThrow();
    expect(queue.pendingCount).toBe(1);
    await queue.flush();
    expect(save).toHaveBeenLastCalledWith([
      { questionId: 'two', selectedOptions: ['€'.repeat(15)] },
    ]);
  });
});
