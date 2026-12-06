import { Alert, Box, Button, MenuItem, Stack, TextField } from '@mui/material';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';

import { useCodeDraft } from '../../../component-catalog/CodeEditor/useCodeDraft';
import { submissionsService } from '../../../services/submissions/submissionsService';

import { SubmissionResult } from './SubmissionResult';

import type { ProblemDetail } from '../../../services/problems/problemsService.types';
import type { ExecutionResult } from '../../../services/submissions/submissionsService.types';
import type { SupportedLanguage } from '../../../services/user/userService.types';

const Editor = lazy(() =>
  import('../../../component-catalog/CodeEditor/CodeEditor').then((module) => ({
    default: module.CodeEditor,
  }))
);

export function ProblemExecution({
  problem,
  onSubmitted,
}: {
  problem: ProblemDetail;
  onSubmitted: () => void;
}) {
  // Only languages currently implemented by the queued grader, with server-owned starters.
  const starters = (problem.starterCodes ?? []).filter(
    (item): item is { language: 'javascript' | 'python'; code: string } =>
      item.language === 'javascript' || item.language === 'python'
  );
  const [language, setLanguage] = useState<SupportedLanguage>(
    starters[0]?.language ?? 'javascript'
  );
  const starter = starters.find((item) => item.language === language)?.code ?? '';
  const draft = useCodeDraft(problem.id, language, starter);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<ExecutionResult>();
  const [queuedId, setQueuedId] = useState<string>();
  const active = useRef<AbortController | null>(null);
  const queued = useRef<string | undefined>(undefined);
  useEffect(() => () => active.current?.abort(), []);

  async function execute(mode: 'run' | 'submit' | 'check') {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    setError('');
    setResult(undefined);
    try {
      const onQueued = (id: string) => {
        queued.current = id;
        setQueuedId(id);
      };
      const payload = { problemId: problem.id, language, code: draft.code };
      const value =
        mode === 'check' && queued.current
          ? await submissionsService.waitForResult(queued.current, controller.signal)
          : mode === 'run'
            ? await submissionsService.run(payload, controller.signal, onQueued)
            : await submissionsService.submit(payload, controller.signal, onQueued);
      if (controller.signal.aborted) return;
      setResult(value);
      queued.current = undefined;
      setQueuedId(undefined);
      onSubmitted();
    } catch (failure) {
      if (!controller.signal.aborted) {
        setError(
          queued.current
            ? 'Your request was saved. Check its result again without sending your code twice.'
            : failure instanceof Error
              ? failure.message
              : 'Could not send your code. Please try again.'
        );
      }
    } finally {
      if (!controller.signal.aborted) setBusy(false);
      if (active.current === controller) active.current = null;
    }
  }

  if (!problem.functionName || starters.length === 0)
    return <Alert severity="info">This problem is not configured for code execution yet.</Alert>;
  return (
    <Stack spacing={2} sx={{ p: 2 }} aria-busy={busy}>
      <TextField
        select
        label="Language"
        value={language}
        disabled={busy}
        onChange={(event) => setLanguage(event.target.value as SupportedLanguage)}
      >
        {starters.map((item) => (
          <MenuItem key={item.language} value={item.language}>
            {item.language === 'javascript' ? 'JavaScript' : 'Python'}
          </MenuItem>
        ))}
      </TextField>
      {draft.saveFailed && (
        <Alert severity="warning">
          Your draft could not be saved on this device. Keep this page open or copy your code.
        </Alert>
      )}
      <Box inert={busy || undefined}>
        <Suspense fallback={<p>Loading editor…</p>}>
          <Editor
            value={draft.code}
            language={language}
            onChange={(value) => {
              if (!active.current) draft.setCode(value);
            }}
            onRun={() => {
              if (!queued.current) void execute('run');
            }}
          />
        </Suspense>
      </Box>
      <Stack direction="row" spacing={1}>
        <Button
          variant="outlined"
          disabled={busy || !!queuedId}
          onClick={() => void execute('run')}
        >
          Run
        </Button>
        <Button
          variant="contained"
          disabled={busy || !!queuedId}
          onClick={() => void execute('submit')}
        >
          Submit
        </Button>
        {queuedId && (
          <Button disabled={busy} onClick={() => void execute('check')}>
            Check result
          </Button>
        )}
      </Stack>
      {busy && <p role="status">Waiting for execution…</p>}
      {error && <Alert severity="error">{error}</Alert>}
      {result && <SubmissionResult result={result} />}
    </Stack>
  );
}
