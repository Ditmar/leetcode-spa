import { describe, expect, it, vi } from 'vitest';

import { createSessionClock } from './sessionClock';

describe('server-based session clock', () => {
  it('subtracts elapsed monotonic time and never depends on a wrong wall clock', () => {
    let monotonic = 1500;
    const remaining = createSessionClock(60, 1000, 1500, () => monotonic);
    expect(remaining()).toBe(60);
    const spy = vi.spyOn(Date, 'now').mockReturnValue(99999999999999);
    monotonic += 10000;
    expect(remaining()).toBe(50);
    spy.mockReturnValue(-999999);
    monotonic += 50000;
    expect(remaining()).toBe(0);
    spy.mockRestore();
  });
  it('does not revive an already expired session and rejects invalid timing', () => {
    expect(createSessionClock(0, 0, 500, () => 500)()).toBe(0);
    expect(() => createSessionClock(NaN, 0, 0)).toThrow();
    expect(() => createSessionClock(30, 100, 10)).toThrow();
  });
});
