import { useCallback, useEffect, useRef } from 'react';

const warning = 'Leave this test? The timer will keep running and unsaved answers may be lost.';

/** Enable while a session is active or answers are pending; disable after confirmed submission. */
export function useTestLeaveGuard(enabled: boolean) {
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  const requestLeave = useCallback((navigate: () => void): boolean => {
    if (enabledRef.current && !window.confirm(warning)) return false;
    navigate();
    return true;
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (!enabledRef.current) return;
      event.preventDefault();
      // Browsers choose their own warning text. Never attempt an async save here.
      event.returnValue = '';
    };
    const click = (event: MouseEvent) => {
      if (
        !enabledRef.current ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const target = event.target instanceof Element ? event.target : null;
      const anchor = target?.closest('a[href]');
      if (
        !(anchor instanceof HTMLAnchorElement) ||
        anchor.hasAttribute('download') ||
        (anchor.target && anchor.target !== '_self')
      )
        return;
      const destination = new URL(anchor.href, window.location.href);
      const current = new URL(window.location.href);
      // In-page question anchors and a reload of the exact URL do not need two prompts.
      if (
        destination.origin === current.origin &&
        destination.pathname === current.pathname &&
        destination.search === current.search
      )
        return;
      if (!window.confirm(warning)) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };
    window.addEventListener('beforeunload', beforeUnload);
    document.addEventListener('click', click, true);
    return () => {
      window.removeEventListener('beforeunload', beforeUnload);
      document.removeEventListener('click', click, true);
    };
  }, [enabled]);

  return requestLeave;
}
