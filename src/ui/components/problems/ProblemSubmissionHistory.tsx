import { Alert, Button, Stack } from '@mui/material';
import { useEffect, useState } from 'react';

import { submissionsService } from '../../../services/submissions/submissionsService';

import { SubmissionResult } from './SubmissionResult';

import type {
  SubmissionListResponse,
  Submission,
} from '../../../services/submissions/submissionsService.types';

export function ProblemSubmissionHistory({
  problemId,
  revision = 0,
}: {
  problemId: string;
  revision?: number;
}) {
  const [page, setPage] = useState(1);
  const [retry, setRetry] = useState(0);
  const [history, setHistory] = useState<SubmissionListResponse>();
  const [selected, setSelected] = useState<Submission>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    submissionsService
      .getHistory({ problemId, page, limit: 10 }, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setHistory(data);
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError('Could not load your submissions. Sign in and try again.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [problemId, revision, page, retry]);
  return (
    <Stack spacing={1} sx={{ p: 2 }} aria-label="Your submissions">
      {loading ? (
        <p role="status">Loading submissions…</p>
      ) : error ? (
        <Alert severity="error">{error}</Alert>
      ) : (
        <>
          {history?.items.length === 0 && <p>No submissions yet.</p>}
          {history?.items.map((item) => (
            <Button key={item.id} onClick={() => setSelected(item)}>
              {new Date(item.submittedAt).toLocaleString()} — {item.language} —{' '}
              {item.status.replaceAll('_', ' ')}
            </Button>
          ))}
          <Stack direction="row">
            <Button disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>
              Previous page
            </Button>
            <Button
              disabled={!history || page >= history.totalPages}
              onClick={() => setPage((value) => value + 1)}
            >
              Next page
            </Button>
          </Stack>
        </>
      )}
      <Button
        disabled={loading}
        onClick={() => {
          setSelected(undefined);
          setRetry((value) => value + 1);
        }}
      >
        Refresh history
      </Button>
      {selected && <SubmissionResult result={selected} />}
    </Stack>
  );
}
