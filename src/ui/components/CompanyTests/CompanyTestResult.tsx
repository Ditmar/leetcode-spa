import { Alert, Button, Paper, Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';

import { testResultsService } from '../../../services/tests/testResultsService';
import ClientOnlyMuiProvider from '../../../style-library/ClientOnlyMuiProvider';

import type { TestResult } from '../../../services/tests/testResultsService';

export function CompanyTestResultContent({ submissionId }: { submissionId: string }) {
  const [result, setResult] = useState<TestResult | null>(null);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setResult(null);
    setError('');
    void testResultsService
      .get(submissionId, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setResult(data);
      })
      .catch((failure: unknown) => {
        if (controller.signal.aborted) return;
        const status =
          typeof failure === 'object' && failure !== null && 'status' in failure
            ? failure.status
            : 0;
        setError(
          status === 404
            ? 'Result not found or unavailable for this account.'
            : status === 401
              ? 'Sign in to view this result.'
              : 'Unable to load your result. Please retry.'
        );
      });
    return () => controller.abort();
  }, [submissionId, retry]);

  if (error)
    return (
      <Stack spacing={2}>
        <Typography component="h1" variant="h4">
          Test result
        </Typography>
        <Alert severity="error">{error}</Alert>
        <Button onClick={() => setRetry((value) => value + 1)}>Retry result</Button>
        <Button href="/tests">Back to tests</Button>
      </Stack>
    );
  if (!result) return <Typography role="status">Loading result…</Typography>;
  const percentage = result.maxScore > 0 ? (result.score / result.maxScore) * 100 : 0;
  const pending = result.questions.some(
    (q) => q.answer && (q.answer.isCorrect === null || q.answer.points === null)
  );
  const correct = result.questions.filter((q) => q.answer?.isCorrect === true).length;
  const incorrect = result.questions.filter((q) => q.answer?.isCorrect === false).length;
  const unanswered = result.questions.filter((q) => !q.answer).length;
  return (
    <Stack spacing={3}>
      <Typography component="h1" variant="h4">
        {result.test.name} — result
      </Typography>
      <Typography>
        {result.score} / {result.maxScore} points · {percentage.toFixed(1)}%
      </Typography>
      <Typography>
        {pending ? 'Grading pending' : percentage >= 70 ? 'Passed' : 'Not passed'}
      </Typography>
      <Typography>
        {correct} correct · {incorrect} incorrect · {unanswered} unanswered ·{' '}
        {result.questions.length} total
      </Typography>
      <Typography>
        Submitted:{' '}
        <time dateTime={result.submittedAt}>{new Date(result.submittedAt).toLocaleString()}</time>
      </Typography>
      {result.questions.map((q, index) => (
        <Paper key={q.id} component="section" variant="outlined" sx={{ p: 2 }}>
          <Typography component="h2" variant="h6">
            Question {index + 1}
          </Typography>
          <Typography sx={{ whiteSpace: 'pre-wrap' }}>{q.text}</Typography>
          <Typography>
            {q.answer === null
              ? 'Unanswered'
              : q.answer.isCorrect === null || q.answer.points === null
                ? 'Grading pending'
                : q.answer.isCorrect
                  ? 'Correct'
                  : 'Incorrect'}{' '}
            · {q.answer && q.answer.points === null ? 'Pending' : (q.answer?.points ?? 0)} /{' '}
            {q.points} points
          </Typography>
          {q.type === 'MCQ' && (
            <>
              <Typography>
                Your answer:{' '}
                {q.answer?.selectedOptions.length
                  ? q.answer.selectedOptions
                      .map((id) => q.options?.find((o) => o.id === id)?.text ?? id)
                      .join(', ')
                  : 'No answer'}
              </Typography>
              <Typography>
                Correct answers:{' '}
                {(q.correctAnswer ?? [])
                  .map((id) => q.options?.find((o) => o.id === id)?.text ?? id)
                  .join(', ') || 'Not available'}
              </Typography>
            </>
          )}
          {q.type === 'PROGRAMMING' && q.answer?.code !== null && q.answer?.code !== undefined && (
            <>
              <Typography>Language: {q.answer.language ?? 'Not specified'}</Typography>
              <Typography component="pre" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                {q.answer.code}
              </Typography>
            </>
          )}
        </Paper>
      ))}
      <Button href="/tests">Back to tests</Button>
    </Stack>
  );
}

export default function CompanyTestResult({ submissionId }: { submissionId: string }) {
  return (
    <ClientOnlyMuiProvider>
      <CompanyTestResultContent submissionId={submissionId} />
    </ClientOnlyMuiProvider>
  );
}
