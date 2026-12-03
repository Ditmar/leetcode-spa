import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { useCallback, useEffect, useState } from 'react';

import { Alert } from '../../../component-catalog/Alert/Alert';
import { isApiError } from '../../../services/api/apiClient';
import authService from '../../../services/auth/authService.active';
import {
  AUTH_SIGN_IN_EVENT,
  AUTH_SIGN_OUT_EVENT,
} from '../../../services/auth/authService.constants';
import { submissionsService } from '../../../services/submissions/submissionsService';
import ClientOnlyMuiProvider from '../../../style-library/ClientOnlyMuiProvider';

import {
  LANGUAGE_LABELS,
  SUBMISSION_STATUS_COLORS,
  SUBMISSION_STATUS_LABELS,
  formatSubmissionDateTime,
  saveEditorDraft,
} from './submissionsUtils';

import type { Submission } from '../../../services/submissions/submissionsService.types';

export interface SubmissionDetailViewProps {
  submissionId: string;
  initialSubmission?: Submission | null;
  initialUnauthenticated?: boolean;
}

function getHttpStatus(error: unknown): number | null {
  if (isApiError(error)) return error.status;
  if (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    typeof (error as { status: unknown }).status === 'number'
  ) {
    return (error as { status: number }).status;
  }
  return null;
}

/**
 * Interactive submission detail view displaying read-only code, test outcomes,
 * local timestamp, and an Open in editor button.
 */
export function SubmissionDetailContent({
  submissionId,
  initialSubmission = null,
  initialUnauthenticated = false,
}: SubmissionDetailViewProps) {
  const [mounted, setMounted] = useState(false);
  const [submission, setSubmission] = useState<Submission | null>(initialSubmission);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [unauthenticated, setUnauthenticated] = useState<boolean>(initialUnauthenticated);
  const [copied, setCopied] = useState<boolean>(false);

  const loadSubmission = useCallback(async () => {
    setLoading(true);
    setError(null);
    setUnauthenticated(false);
    try {
      const loaded = await submissionsService.getById(submissionId);
      setSubmission(loaded);
    } catch (err) {
      if (getHttpStatus(err) === 401) {
        setSubmission(null);
        setUnauthenticated(true);
      } else {
        setError('Could not load submission details.');
      }
    } finally {
      setLoading(false);
    }
  }, [submissionId]);

  useEffect(() => {
    setMounted(true);

    let cancelled = false;
    async function hydrateIfNeeded() {
      if (!initialUnauthenticated && initialSubmission !== null) return;
      try {
        const session = await authService.hydrateFromServer();
        if (cancelled) return;
        if (!session) {
          setUnauthenticated(true);
          return;
        }
        await loadSubmission();
      } catch {
        if (!cancelled) setUnauthenticated(true);
      }
    }

    void hydrateIfNeeded();

    function handleSignIn() {
      void loadSubmission();
    }

    function handleSignOut() {
      setSubmission(null);
      setUnauthenticated(true);
    }

    window.addEventListener(AUTH_SIGN_IN_EVENT, handleSignIn);
    window.addEventListener(AUTH_SIGN_OUT_EVENT, handleSignOut);
    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_SIGN_IN_EVENT, handleSignIn);
      window.removeEventListener(AUTH_SIGN_OUT_EVENT, handleSignOut);
    };
  }, [initialSubmission, initialUnauthenticated, loadSubmission]);

  const handleCopyCode = async () => {
    if (!submission?.code || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(submission.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (loading && !submission) {
    return (
      <Box
        data-testid="submission-detail-loading"
        sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
      >
        <Skeleton variant="rounded" height={120} />
        <Skeleton variant="rounded" height={240} />
      </Box>
    );
  }

  if (unauthenticated && !submission) {
    return (
      <Alert severity="info" title="Sign in required">
        <Box component="span" sx={{ display: 'block', mb: 1.5 }}>
          Sign in to inspect your submission source code and test results.
        </Box>
        <Button
          variant="contained"
          size="small"
          href={`/login?redirect=/submissions/${encodeURIComponent(submissionId)}`}
        >
          Sign in
        </Button>
      </Alert>
    );
  }

  if (error && !submission) {
    return (
      <Alert severity="error" title="Submission unavailable">
        <Box component="span" sx={{ display: 'block', mb: 1.5 }}>
          {error}
        </Box>
        <Button variant="outlined" size="small" onClick={() => void loadSubmission()}>
          Retry
        </Button>
      </Alert>
    );
  }

  if (!submission) {
    return null;
  }

  const editorHref = `/problems/${submission.problemId}?submissionId=${encodeURIComponent(submission.id)}`;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box>
        <Button
          component="a"
          href="/submissions"
          size="small"
          startIcon={<ArrowBackOutlinedIcon fontSize="small" />}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Back to submissions
        </Button>
      </Box>

      {/* Summary card */}
      <Paper
        variant="outlined"
        sx={{ p: 3, bgcolor: 'var(--card)', borderColor: 'var(--border)', borderRadius: 2 }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 1 }}>
              <Chip
                label={SUBMISSION_STATUS_LABELS[submission.status] ?? submission.status}
                size="small"
                color={SUBMISSION_STATUS_COLORS[submission.status] ?? 'default'}
              />
              <Chip
                label={LANGUAGE_LABELS[submission.language] ?? submission.language}
                size="small"
                variant="outlined"
              />
            </Box>
            <Typography variant="h5" component="h1" sx={{ fontWeight: 700 }}>
              Problem #{submission.problemId} Submission
            </Typography>
            <Typography variant="body2" sx={{ color: 'var(--muted-foreground)', mt: 0.5 }}>
              Submitted {formatSubmissionDateTime(submission.submittedAt, mounted)}
            </Typography>
          </Box>

          <Button
            component="a"
            href={editorHref}
            variant="contained"
            size="small"
            endIcon={<OpenInNewOutlinedIcon fontSize="small" />}
            onClick={() =>
              saveEditorDraft(submission.problemId, {
                code: submission.code,
                language: submission.language,
                submissionId: submission.id,
              })
            }
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            Open in editor
          </Button>
        </Box>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, mt: 2 }}>
          <Typography variant="body2">
            <strong>Tests passed:</strong> {submission.passedTests}/{submission.totalTests}
          </Typography>
          <Typography variant="body2">
            <strong>Runtime:</strong>{' '}
            {submission.runtime !== undefined ? `${submission.runtime} ms` : '—'}
          </Typography>
          <Typography variant="body2">
            <strong>Memory:</strong>{' '}
            {submission.memory !== undefined ? `${submission.memory} KB` : '—'}
          </Typography>
        </Box>
      </Paper>

      {/* Read-only Code Viewer */}
      <Paper
        variant="outlined"
        sx={{ p: 3, bgcolor: 'var(--card)', borderColor: 'var(--border)', borderRadius: 2 }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 1.5,
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Submitted Code (Read-only)
          </Typography>
          <Button
            size="small"
            variant="outlined"
            startIcon={<ContentCopyOutlinedIcon fontSize="small" />}
            onClick={() => void handleCopyCode()}
            sx={{ textTransform: 'none' }}
          >
            {copied ? 'Copied' : 'Copy code'}
          </Button>
        </Box>

        <Box
          component="pre"
          aria-label="Submitted code"
          sx={{
            m: 0,
            p: 2,
            borderRadius: 1.5,
            bgcolor: 'var(--muted)',
            color: 'var(--foreground)',
            fontFamily: '"Fira Code", monospace',
            fontSize: '0.85rem',
            lineHeight: 1.6,
            overflowX: 'auto',
          }}
        >
          <code>{submission.code}</code>
        </Box>
      </Paper>

      {/* Errors / Output */}
      {(submission.stderr || submission.stdout) && (
        <Paper
          variant="outlined"
          sx={{ p: 3, bgcolor: 'var(--card)', borderColor: 'var(--border)', borderRadius: 2 }}
        >
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>
            Execution Output
          </Typography>
          {submission.stderr && (
            <Box
              component="pre"
              sx={{
                m: 0,
                p: 1.5,
                borderRadius: 1,
                bgcolor: 'var(--muted)',
                color: 'error.main',
                fontFamily: '"Fira Code", monospace',
                fontSize: '0.8rem',
                overflowX: 'auto',
                mb: submission.stdout ? 1.5 : 0,
              }}
            >
              <code>{submission.stderr}</code>
            </Box>
          )}
          {submission.stdout && (
            <Box
              component="pre"
              sx={{
                m: 0,
                p: 1.5,
                borderRadius: 1,
                bgcolor: 'var(--muted)',
                color: 'var(--foreground)',
                fontFamily: '"Fira Code", monospace',
                fontSize: '0.8rem',
                overflowX: 'auto',
              }}
            >
              <code>{submission.stdout}</code>
            </Box>
          )}
        </Paper>
      )}

      {/* Test Results */}
      <Paper
        variant="outlined"
        sx={{ p: 3, bgcolor: 'var(--card)', borderColor: 'var(--border)', borderRadius: 2 }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>
          Test Results ({submission.testResults.length})
        </Typography>
        {submission.testResults.length === 0 ? (
          <Typography variant="body2" sx={{ color: 'var(--muted-foreground)' }}>
            No per-case output details were recorded for this submission.
          </Typography>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
            {submission.testResults.map((tc, index) => (
              <Box
                key={index}
                sx={{
                  p: 1.5,
                  borderRadius: 1.5,
                  border: '1px solid var(--border)',
                  bgcolor: 'var(--background)',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    mb: 1,
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    Case #{index + 1}
                  </Typography>
                  <Chip
                    label={tc.passed ? 'Passed' : 'Failed'}
                    size="small"
                    color={tc.passed ? 'success' : 'error'}
                    variant="outlined"
                  />
                </Box>
                <Typography variant="caption" sx={{ display: 'block', fontFamily: 'monospace' }}>
                  Input: {tc.input}
                </Typography>
                <Typography variant="caption" sx={{ display: 'block', fontFamily: 'monospace' }}>
                  Expected: {tc.expectedOutput}
                </Typography>
                <Typography variant="caption" sx={{ display: 'block', fontFamily: 'monospace' }}>
                  Actual: {tc.actualOutput}
                </Typography>
              </Box>
            ))}
          </Box>
        )}
      </Paper>
    </Box>
  );
}

/**
 * Interactive submission detail island wrapped in ClientOnlyMuiProvider.
 */
export default function SubmissionDetailView(props: SubmissionDetailViewProps) {
  return (
    <ClientOnlyMuiProvider>
      <SubmissionDetailContent {...props} />
    </ClientOnlyMuiProvider>
  );
}
