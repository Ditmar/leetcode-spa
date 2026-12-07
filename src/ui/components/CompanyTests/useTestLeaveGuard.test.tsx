import { fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useTestLeaveGuard } from './useTestLeaveGuard';

function Navigation({ enabled }: { enabled: boolean }) {
  useTestLeaveGuard(enabled);
  return (
    <>
      <a href="/other">
        <span>Exit test</span>
      </a>
      <a href="#question-2">Question two</a>
      <a href="/other" target="_blank">
        New tab
      </a>
      <a href="/file" download>
        Download
      </a>
    </>
  );
}

describe('test leave guard', () => {
  afterEach(() => vi.restoreAllMocks());

  it('warns on refresh/close while active and removes the listener after completion', () => {
    const { rerender, unmount } = renderHook(({ enabled }) => useTestLeaveGuard(enabled), {
      initialProps: { enabled: true },
    });
    const active = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(active);
    expect(active.defaultPrevented).toBe(true);
    rerender({ enabled: false });
    const completed = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(completed);
    expect(completed.defaultPrevented).toBe(false);
    rerender({ enabled: true });
    unmount();
    const removed = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(removed);
    expect(removed.defaultPrevented).toBe(false);
  });

  it('cancels nested link clicks before another navigation handler runs', () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    render(<Navigation enabled />);
    const navigate = vi.fn();
    const link = screen.getByRole('link', { name: 'Exit test' });
    link.addEventListener('click', navigate);
    expect(fireEvent.click(screen.getByText('Exit test'))).toBe(false);
    expect(confirm).toHaveBeenCalledOnce();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('does not interrupt question anchors, new tabs, downloads or modified clicks', () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    render(<Navigation enabled />);
    // Prevent jsdom's actual navigation after the guard has inspected the event.
    const suppress = (event: MouseEvent) => event.preventDefault();
    document.addEventListener('click', suppress);
    try {
      fireEvent.click(screen.getByRole('link', { name: 'Question two' }));
      fireEvent.click(screen.getByRole('link', { name: 'New tab' }));
      fireEvent.click(screen.getByRole('link', { name: 'Download' }));
      fireEvent.click(screen.getByRole('link', { name: 'Exit test' }), { ctrlKey: true });
      expect(confirm).not.toHaveBeenCalled();
    } finally {
      document.removeEventListener('click', suppress);
    }
  });

  it('uses the current session state for explicit navigation without stale closures', () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const navigate = vi.fn();
    const { result, rerender } = renderHook(({ enabled }) => useTestLeaveGuard(enabled), {
      initialProps: { enabled: true },
    });
    const requestLeave = result.current;
    expect(requestLeave(navigate)).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
    confirm.mockReturnValue(true);
    expect(requestLeave(navigate)).toBe(true);
    expect(navigate).toHaveBeenCalledOnce();
    rerender({ enabled: false });
    confirm.mockClear();
    expect(requestLeave(navigate)).toBe(true);
    expect(confirm).not.toHaveBeenCalled();
  });
});
