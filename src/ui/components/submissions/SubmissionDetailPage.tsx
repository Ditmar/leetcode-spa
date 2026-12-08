import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';

import { AUTH_SIGN_OUT_EVENT } from '../../../services/auth/authService.constants';
import { problemsService } from '../../../services/problems/problemsService';
import { submissionsService } from '../../../services/submissions/submissionsService';
import { SubmissionServiceError } from '../../../services/submissions/submissionsService.errors';
import ClientOnlyMuiProvider from '../../../style-library/ClientOnlyMuiProvider';

import SubmissionDetailView from './SubmissionDetailView';

import type { Submission } from '../../../services/submissions/submissionsService.types';

export interface SubmissionDetailPageProps {
  submissionId: string;
  navigate?: (url: string) => void;
}

function isAbortedError(error: unknown): boolean {
  return (
    (error instanceof SubmissionServiceError && (error.code === 'ABORTED' || error.status === 0)) ||
    (error instanceof DOMException && error.name === 'AbortError')
  );
}

function getHttpStatus(error: unknown): number | undefined {
  if (error instanceof SubmissionServiceError) return error.status;
  if (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    typeof (error as { status: unknown }).status === 'number'
  ) {
    return (error as { status: number }).status;
  }
  return undefined;
}

export function SubmissionDetailPageView({
  submissionId,
  navigate = (url: string) => {
    window.location.assign(url);
  },
}: SubmissionDetailPageProps) {
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [problemTitle, setProblemTitle] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [errorKind, setErrorKind] = useState<'none' | 'not-found' | 'unauthorized' | 'error'>(
    'none'
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const handleSignOut = () => {
      setSubmission(null);
      setErrorKind('unauthorized');
    };
    window.addEventListener(AUTH_SIGN_OUT_EVENT, handleSignOut);
    return () => window.removeEventListener(AUTH_SIGN_OUT_EVENT, handleSignOut);
  }, []);

  useEffect(() => {
    if (!submissionId) {
      setLoading(false);
      setErrorKind('not-found');
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setErrorKind('none');
    setErrorMessage(null);

    submissionsService
      .getById(submissionId, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setSubmission(data);
        problemsService
          .getProblemById(data.problemId, { signal: controller.signal })
          .then((problem) => {
            if (!controller.signal.aborted) {
              setProblemTitle(problem.title);
            }
          })
          .catch(() => {
            // Non-critical: problem ID link still renders without title
          });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || isAbortedError(err)) return;
        const status = getHttpStatus(err);
        if (status === 401) {
          setSubmission(null);
          setErrorKind('unauthorized');
          return;
        }
        if (status === 404 || status === 403) {
          setSubmission(null);
          setErrorKind('not-found');
          return;
        }
        setErrorKind('error');
        setErrorMessage(
          err instanceof Error && err.message
            ? err.message
            : 'Could not load this submission. Please try again.'
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [submissionId, reloadTick]);

  const loginHref = `/login?redirect=${encodeURIComponent(`/submissions/${submissionId}`)}`;

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 }, minHeight: 'calc(100vh - 140px)' }}>
      <Stack spacing={3} data-testid="submission-detail-page">
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          flexWrap="wrap"
          gap={1}
        >
          <Button
            component="a"
            href="/submissions"
            size="small"
            color="inherit"
            startIcon={<ArrowBackIcon fontSize="small" />}
            sx={{ textTransform: 'none', fontWeight: 600 }}
            data-testid="back-to-submissions-link"
          >
            Back to My Submissions
          </Button>
          <Typography variant="caption" color="text.secondary">
            Submission ID: {submissionId}
          </Typography>
        </Stack>

        {loading ? (
          <Stack spacing={2} data-testid="submission-detail-loading">
            <Skeleton variant="rounded" height={40} width="50%" />
            <Skeleton variant="rounded" height={88} />
            <Skeleton variant="rounded" height={300} />
          </Stack>
        ) : errorKind === 'unauthorized' ? (
          <Paper
            elevation={0}
            sx={{
              p: 5,
              textAlign: 'center',
              border: 1,
              borderColor: 'var(--border)',
              borderRadius: 2,
              bgcolor: 'var(--card)',
            }}
            data-testid="submission-detail-unauthorized"
          >
            <LockOutlinedIcon sx={{ fontSize: 44, color: 'text.secondary', mb: 1.5 }} />
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Sign in required
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
              Sign in to view your submission details.
            </Typography>
            <Button
              component="a"
              href={loginHref}
              variant="contained"
              sx={{ textTransform: 'none', fontWeight: 600 }}
            >
              Sign in
            </Button>
          </Paper>
        ) : errorKind === 'not-found' ? (
          <Paper
            elevation={0}
            sx={{
              p: 5,
              textAlign: 'center',
              border: 1,
              borderColor: 'var(--border)',
              borderRadius: 2,
              bgcolor: 'var(--card)',
            }}
            data-testid="submission-detail-not-found"
          >
            <SearchOffIcon sx={{ fontSize: 44, color: 'text.secondary', mb: 1.5 }} />
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Submission not found
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
              This submission does not exist or belongs to another account.
            </Typography>
            <Button
              component="a"
              href="/submissions"
              variant="contained"
              sx={{ textTransform: 'none', fontWeight: 600 }}
            >
              Go to My Submissions
            </Button>
          </Paper>
        ) : errorKind === 'error' ? (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => setReloadTick((tick) => tick + 1)}
              >
                Retry
              </Button>
            }
            data-testid="submission-detail-error"
          >
            {errorMessage}
          </Alert>
        ) : submission ? (
          <Box>
            <Typography variant="h4" component="h1" fontWeight={700} sx={{ mb: 2.5 }}>
              Submission Details
            </Typography>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2, sm: 3 },
                border: 1,
                borderColor: 'var(--border)',
                borderRadius: 2,
                bgcolor: 'var(--card)',
              }}
            >
              <SubmissionDetailView
                submission={submission}
                problemTitle={problemTitle}
                showProblemLink
                navigate={navigate}
              />
            </Paper>
          </Box>
        ) : null}
      </Stack>
    </Container>
  );
}

export default function SubmissionDetailPage(props: SubmissionDetailPageProps) {
  return (
    <ClientOnlyMuiProvider>
      <SubmissionDetailPageView {...props} />
    </ClientOnlyMuiProvider>
  );
}
