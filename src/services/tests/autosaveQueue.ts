export interface IdentifiedAnswer {
  questionId: string;
}

/** Serial, retryable autosave. The UI owns debounce, abort and leave warnings. */
export class AutosaveQueue<T extends IdentifiedAnswer> {
  private readonly dirty = new Map<string, { revision: number; value: T; bytes: number }>();
  private revision = 0;
  private flushing: Promise<void> | null = null;

  constructor(
    private readonly save: (answers: T[]) => Promise<void>,
    private readonly maxBatchBytes = 256 * 1024
  ) {
    if (!Number.isInteger(maxBatchBytes) || maxBatchBytes < 16)
      throw new Error('Invalid autosave batch limit');
  }

  get pendingCount(): number {
    return this.dirty.size;
  }

  update(answer: T): void {
    if (!answer.questionId) throw new Error('Missing question ID');
    const serialized = JSON.stringify(answer);
    const bytes = new TextEncoder().encode(serialized).byteLength;
    if (bytes + 2 > this.maxBatchBytes) throw new Error('Answer exceeds autosave size limit');
    // Defensive copy: caller edits after update must not mutate queued work.
    this.dirty.set(answer.questionId, {
      revision: ++this.revision,
      value: JSON.parse(serialized) as T,
      bytes,
    });
  }

  flush(): Promise<void> {
    if (this.flushing) return this.flushing;
    // Set the promise before invoking the transport, including re-entrant calls.
    this.flushing = Promise.resolve()
      .then(() => this.drain())
      .finally(() => {
        this.flushing = null;
      });
    return this.flushing;
  }

  private async drain(): Promise<void> {
    while (this.dirty.size > 0) {
      const batch: Array<[string, { revision: number; value: T; bytes: number }]> = [];
      let bytes = 2;
      for (const entry of this.dirty) {
        const next = bytes + entry[1].bytes + (batch.length ? 1 : 0);
        if (batch.length === 100 || next > this.maxBatchBytes) break;
        batch.push(entry);
        bytes = next;
      }
      if (batch.length === 0) throw new Error('Unable to form autosave batch');
      // The transport cannot mutate the queue's retry snapshot either.
      await this.save(batch.map(([, entry]) => JSON.parse(JSON.stringify(entry.value)) as T));
      for (const [id, sent] of batch) {
        if (this.dirty.get(id)?.revision === sent.revision) this.dirty.delete(id);
      }
    }
  }
}
