import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from '@mui/material';
import { useEffect, useRef, useState } from 'react';

import { AutosaveQueue } from '../../../services/tests/autosaveQueue';

import TestChoiceQuestion from './TestChoiceQuestion';
import { useTestLeaveGuard } from './useTestLeaveGuard';

import type {
  AttemptAnswer,
  AttemptEditorProps,
  AttemptResult,
  AttemptSession,
  AttemptTransport,
} from '../../../services/tests/testAttempt.types';
import type { ComponentType } from 'react';

export type { AttemptSession, AttemptTransport } from '../../../services/tests/testAttempt.types';

/** Complete attempt UI; transport and the shared SPA-019 editor are injected. */
export default function TestAttempt({
  transport,
  Editor,
}: {
  transport: AttemptTransport;
  Editor?: ComponentType<AttemptEditorProps>;
}) {
  const [session, setSession] = useState<AttemptSession | null>(null);
  const [answers, setAnswers] = useState<Record<string, AttemptAnswer>>({});
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [error, setError] = useState('');
  const [saveStatus, setSaveStatus] = useState('All changes saved');
  const [submitting, setSubmitting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [retry, setRetry] = useState(0);
  const answerRef = useRef(answers);
  const queue = useRef<AutosaveQueue<AttemptAnswer> | null>(null);
  const connection = useRef<AbortController | null>(null);
  const busy = useRef(false);
  const expiredAttempt = useRef(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const active = !!session && !result;
  useTestLeaveGuard(active);

  useEffect(() => {
    const controller = new AbortController();
    connection.current = controller;
    setError('');
    void transport
      .resume(controller.signal)
      .then((loaded) => {
        if (controller.signal.aborted) return;
        if (loaded.completed) {
          setResult(loaded.completed);
          return;
        }
        if (
          !loaded.questions.length ||
          loaded.questions.length > 100 ||
          new Set(loaded.questions.map((q) => q.id)).size !== loaded.questions.length
        )
          throw new Error('Invalid question set');
        const ids = new Set(loaded.questions.map((q) => q.id));
        if (loaded.answers.some((a) => !ids.has(a.questionId)))
          throw new Error('Invalid restored answers');
        const restored = Object.fromEntries(loaded.answers.map((a) => [a.questionId, a]));
        answerRef.current = restored;
        setAnswers(restored);
        queue.current = new AutosaveQueue((batch) =>
          transport.save(loaded.id, batch, controller.signal)
        );
        setSession(loaded);
        setRemaining(loaded.remainingSeconds());
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError(
            'Unable to recover this test. Retry recovery; no replacement session was started.'
          );
      });
    return () => {
      controller.abort();
      clearTimeout(saveTimer.current);
    };
  }, [transport, retry]);

  useEffect(() => {
    if (!session || result || !connection.current) return;
    const controller = new AbortController();
    let generation = 0;
    const resync = () => {
      const request = ++generation;
      void transport
        .resume(controller.signal)
        .then((fresh) => {
          if (controller.signal.aborted || request !== generation) return;
          if (fresh.id !== session.id) {
            setError(
              'The server returned another session. Your current answers have been retained.'
            );
            return;
          }
          if (fresh.completed) {
            setResult(fresh.completed);
            return;
          }
          // Refresh timing only: a stale server answer must never overwrite local edits.
          setSession((current) =>
            current ? { ...current, remainingSeconds: fresh.remainingSeconds } : current
          );
        })
        .catch(() => {
          if (!controller.signal.aborted && request === generation)
            setError('Unable to resynchronize time. The current timer keeps running.');
        });
    };
    window.addEventListener('focus', resync);
    window.addEventListener('online', resync);
    return () => {
      controller.abort();
      window.removeEventListener('focus', resync);
      window.removeEventListener('online', resync);
    };
  }, [session?.id, result, transport]);

  const flush = async () => {
    try {
      await queue.current?.flush();
      if (!connection.current?.signal.aborted)
        setSaveStatus(queue.current?.pendingCount ? 'Changes pending' : 'All changes saved');
    } catch {
      if (!connection.current?.signal.aborted)
        setSaveStatus('Saving failed. Your answers remain on this page.');
      throw new Error('Save failed');
    }
  };

  const finish = async (expired = false) => {
    if (!session || !connection.current || busy.current || result) return;
    if (!Editor && session.questions.some((question) => question.type === 'programming')) {
      setError('The programming editor is unavailable. Submission has not been attempted.');
      return;
    }
    busy.current = true;
    setSubmitting(true);
    setConfirming(false);
    setError('');
    clearTimeout(saveTimer.current);
    try {
      // At expiry send the full snapshot directly; a late autosave must not block finalization.
      if (!expired) await flush();
      const completed = await transport.submit(
        session.id,
        Object.values(answerRef.current),
        connection.current.signal
      );
      if (!connection.current.signal.aborted) setResult(completed);
    } catch {
      if (!connection.current.signal.aborted)
        setError(
          expired
            ? 'Time is over, but the server has not confirmed submission. Your answers are retained. Retry submission.'
            : 'Submission was not confirmed. Your answers are retained. Check your connection and retry.'
        );
    } finally {
      busy.current = false;
      if (!connection.current?.signal.aborted) setSubmitting(false);
    }
  };
  const finishRef = useRef(finish);
  finishRef.current = finish;

  useEffect(() => {
    if (!session || result) return;
    const tick = () => {
      const seconds = session.remainingSeconds();
      setRemaining(seconds);
      if (seconds === 0 && !expiredAttempt.current) {
        expiredAttempt.current = true;
        void finishRef.current(true);
      }
    };
    tick();
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [session, result]);

  const change = (answer: AttemptAnswer) => {
    if (busy.current || remaining === 0 || !queue.current) return;
    try {
      queue.current.update(answer);
    } catch {
      setError('This answer is too large to save. Shorten it before continuing.');
      return;
    }
    answerRef.current = { ...answerRef.current, [answer.questionId]: answer };
    setAnswers(answerRef.current);
    setSaveStatus('Changes pending');
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      void flush().catch(() => undefined);
    }, 600);
  };

  if (result)
    return (
      <Stack spacing={2}>
        <Typography component="h1" variant="h4">
          Test result
        </Typography>
        <Typography>
          {result.score} / {result.maxScore} points · {result.percentage.toFixed(1)}%
        </Typography>
        <Typography>{result.passed ? 'Passed' : 'Not passed'}</Typography>
        <Typography>
          {result.breakdown.correct} correct · {result.breakdown.incorrect} incorrect ·{' '}
          {result.breakdown.total} total
        </Typography>
        <Button href={`/tests/results/${encodeURIComponent(result.submissionId)}`}>
          View saved result
        </Button>
        <Button href="/tests">Back to tests</Button>
      </Stack>
    );
  if (!session)
    return (
      <Stack>
        {error ? (
          <>
            <Alert severity="error">{error}</Alert>
            <Button onClick={() => setRetry((value) => value + 1)}>Retry recovery</Button>
          </>
        ) : (
          <Typography role="status">Recovering test…</Typography>
        )}
      </Stack>
    );
  const question = session.questions[index];
  const answer = answers[question.id];
  const locked = submitting || remaining === 0;
  const unsupported = session.questions.some((q) => q.type === 'programming') && !Editor;
  return (
    <Stack spacing={3}>
      <Typography component="h1" variant="h4">
        Test in progress
      </Typography>
      <Typography role="timer" aria-label="Time remaining">
        {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}
      </Typography>
      <Typography role="status">{saveStatus}</Typography>
      {saveStatus.startsWith('Saving failed') && (
        <Button
          disabled={locked}
          onClick={() => {
            void flush().catch(() => undefined);
          }}
        >
          Retry saving
        </Button>
      )}
      {error && <Alert severity="error">{error}</Alert>}
      {unsupported && (
        <Alert severity="error">
          The programming editor is unavailable. This test cannot be submitted from this screen.
        </Alert>
      )}
      <Box component="nav" aria-label="Questions">
        {session.questions.map((q, position) => (
          <Button
            key={q.id}
            aria-label={`Question ${position + 1}${answers[q.id] ? ', answered' : ', unanswered'}`}
            aria-current={index === position ? 'step' : undefined}
            onClick={() => setIndex(position)}
          >
            {position + 1}
          </Button>
        ))}
      </Box>
      {question.type === 'programming' ? (
        <>
          <Typography component="h2">{question.prompt}</Typography>
          {Editor && (
            <Editor
              value={answer?.code ?? question.starterCode ?? ''}
              language={answer?.language ?? 'javascript'}
              disabled={locked}
              onChange={(code, language) => change({ questionId: question.id, code, language })}
            />
          )}
        </>
      ) : (
        <TestChoiceQuestion
          key={question.id}
          prompt={question.prompt}
          mode={question.type}
          options={question.options}
          selected={answer?.selectedOptions ?? []}
          disabled={locked}
          onChange={(selectedOptions) => change({ questionId: question.id, selectedOptions })}
        />
      )}
      <Stack direction="row" spacing={2}>
        <Button disabled={index === 0} onClick={() => setIndex(index - 1)}>
          Previous
        </Button>
        <Button
          disabled={index === session.questions.length - 1}
          onClick={() => setIndex(index + 1)}
        >
          Next
        </Button>
        <Button
          disabled={submitting || unsupported}
          onClick={() => (remaining === 0 ? void finish(true) : setConfirming(true))}
        >
          {remaining === 0 ? 'Retry submission' : 'Submit test'}
        </Button>
      </Stack>
      <Dialog
        open={confirming}
        onClose={() => setConfirming(false)}
        aria-labelledby="test-submit-title"
      >
        <DialogTitle id="test-submit-title">Submit this test?</DialogTitle>
        <DialogContent>
          {Object.keys(answers).length} of {session.questions.length} questions answered. You cannot
          edit after the server confirms submission.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirming(false)}>Keep answering</Button>
          <Button
            onClick={() => {
              void finish();
            }}
          >
            Confirm submission
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
