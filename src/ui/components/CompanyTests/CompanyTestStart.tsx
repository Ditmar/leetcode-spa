import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
} from '@mui/material';
import { useEffect, useRef, useState } from 'react';

import { testStartService } from '../../../services/tests/testStartService';
import ClientOnlyMuiProvider from '../../../style-library/ClientOnlyMuiProvider';

export function CompanyTestStartContent({
  testId,
  duration,
  allowStart = false,
  navigate = (url: string) => window.location.assign(url),
}: {
  testId: string;
  duration: number;
  allowStart?: boolean;
  navigate?: (url: string) => void;
}) {
  const [checking, setChecking] = useState(true);
  const [existing, setExisting] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(false);
  const [starting, setStarting] = useState(false);
  const [retry, setRetry] = useState(0);
  const busy = useRef(false);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => {
    const request = new AbortController();
    controller.current = request;
    setChecking(true);
    setError('');
    void testStartService
      .inspect(testId, { signal: request.signal })
      .then((session) => {
        if (!request.signal.aborted) setExisting(session?.sessionId ?? null);
      })
      .catch(() => {
        if (!request.signal.aborted)
          setError('Unable to check your session. Retry recovery before starting a test.');
      })
      .finally(() => {
        if (!request.signal.aborted) setChecking(false);
      });
    return () => request.abort();
  }, [testId, retry]);
  const attemptUrl = (id: string) =>
    `/tests/${encodeURIComponent(testId)}/attempt?sessionId=${encodeURIComponent(id)}`;
  const begin = async () => {
    if (!allowStart || busy.current || !controller.current) return;
    busy.current = true;
    setStarting(true);
    setError('');
    try {
      const id = await testStartService.begin(testId, { signal: controller.current.signal });
      if (!controller.current.signal.aborted) navigate(attemptUrl(id));
    } catch {
      if (!controller.current.signal.aborted) {
        setError('Start was not confirmed. Recover your session before trying again.');
        setConfirmation(false);
      }
    } finally {
      busy.current = false;
      if (!controller.current?.signal.aborted) setStarting(false);
    }
  };
  return (
    <Stack spacing={2}>
      {checking ? (
        <span role="status">Checking for an active session…</span>
      ) : error ? (
        <>
          <Alert severity="error">{error}</Alert>
          <Button onClick={() => setRetry((value) => value + 1)}>Retry session check</Button>
        </>
      ) : existing ? (
        <Button href={attemptUrl(existing)}>Resume test</Button>
      ) : allowStart ? (
        <Button onClick={() => setConfirmation(true)}>Start test</Button>
      ) : (
        <Alert severity="info">
          Starting a new test is temporarily unavailable. You can still resume an existing session.
        </Alert>
      )}
      <Dialog
        open={confirmation}
        onClose={() => {
          if (!starting) setConfirmation(false);
        }}
        aria-labelledby="start-test-title"
      >
        <DialogTitle id="start-test-title">Start this test?</DialogTitle>
        <DialogContent>
          You have {duration} minutes. The timer continues if you leave or close this page.
        </DialogContent>
        <DialogActions>
          <Button disabled={starting} onClick={() => setConfirmation(false)}>
            Cancel
          </Button>
          <Button
            disabled={starting}
            onClick={() => {
              void begin();
            }}
          >
            {starting ? 'Starting…' : 'Confirm start'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
export default function CompanyTestStart(props: {
  testId: string;
  duration: number;
  allowStart?: boolean;
}) {
  return (
    <ClientOnlyMuiProvider>
      <CompanyTestStartContent {...props} />
    </ClientOnlyMuiProvider>
  );
}
