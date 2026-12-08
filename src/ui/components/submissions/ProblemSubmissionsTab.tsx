import HistoryIcon from '@mui/icons-material/History';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import RefreshIcon from '@mui/icons-material/Refresh';
import TerminalIcon from '@mui/icons-material/Terminal';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';

import Pagination from '../../../component-catalog/Pagination/Pagination';
import { submissionsService } from '../../../services/submissions/submissionsService';
import { SubmissionServiceError } from '../../../services/submissions/submissionsService.errors';

import SubmissionDetailView from './SubmissionDetailView';
import { saveSubmissionDraft } from './submissionDraftBridge';
import {
  formatLanguageLabel,
  formatMemory,
  formatRuntime,
  formatSubmissionDate,
  formatTestSummary,
  getStatusDisplay,
} from './submissionFormatters';

import type { AuthUser } from '../../../services/auth/authService.types';
import type { Submission } from '../../../services/submissions/submissionsService.types';

export interface ProblemSubmissionsTabProps {
  problemId: string | number;
  user: AuthUser | null;
  onOpenInEditor: (submission: Submission) => void;
}

const PAGE_SIZE = 10;

function isAbortedError(error: unknown): boolean {
  return (
    (error instanceof SubmissionServiceError && (error.code === 'ABORTED' || error.status === 0)) ||
    (error instanceof DOMException && error.name === 'AbortError')
  );
}

function isUnauthorizedError(error: unknown): boolean {
  return (
    (error instanceof SubmissionServiceError && error.status === 401) ||
    (typeof error === 'object' &&
      error !== null &&
      'status' in error &&
      (error as { status: unknown }).status === 401)
  );
}

export default function ProblemSubmissionsTab({
  problemId,
  user,
  onOpenInEditor,
}: ProblemSubmissionsTabProps) {
  const [items, setItems] = useState<Submission[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [authRequired, setAuthRequired] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);

  useEffect(() => {
    setPage(1);
    setSelectedSubmission(null);
    setDetailError(null);
  }, [problemId, user?.id]);

  useEffect(() => {
    if (!user) {
      setItems([]);
      setTotal(0);
      setTotalPages(1);
      setError(null);
      setAuthRequired(false);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setAuthRequired(false);

    submissionsService
      .getHistory({ problemId, page, limit: PAGE_SIZE }, controller.signal)
      .then((response) => {
        if (controller.signal.aborted) return;
        setItems(response.items ?? []);
        setTotal(response.total ?? 0);
        setTotalPages(Math.max(1, response.totalPages ?? 1));
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || isAbortedError(err)) return;
        if (isUnauthorizedError(err)) {
          setItems([]);
          setAuthRequired(true);
          return;
        }
        setError(
          err instanceof Error && err.message
            ? err.message
            : 'Could not load your submissions. Please try again.'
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
  }, [problemId, user, page, reloadTick]);

  const handleSelectSubmission = async (submission: Submission) => {
    setSelectedSubmission(submission);
    setDetailError(null);
    setDetailLoading(true);

    try {
      const fullSubmission = await submissionsService.getById(submission.id);
      setSelectedSubmission(fullSubmission);
    } catch (err: unknown) {
      if (isUnauthorizedError(err)) {
        setSelectedSubmission(null);
        setItems([]);
        setAuthRequired(true);
        return;
      }
      // Keep the list submission visible if it already has code; otherwise show error
      if (!submission.code) {
        setDetailError(
          err instanceof Error && err.message ? err.message : 'Could not load submission details.'
        );
      }
    } finally {
      setDetailLoading(false);
    }
  };

  const handleQuickOpenInEditor = async (submission: Submission) => {
    if (submission.code) {
      saveSubmissionDraft(submission.problemId, submission.language, submission.code);
      onOpenInEditor(submission);
      return;
    }

    setOpeningId(submission.id);
    try {
      const fullSubmission = await submissionsService.getById(submission.id);
      saveSubmissionDraft(fullSubmission.problemId, fullSubmission.language, fullSubmission.code);
      onOpenInEditor(fullSubmission);
    } catch (err: unknown) {
      if (isUnauthorizedError(err)) {
        setItems([]);
        setAuthRequired(true);
        return;
      }
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Could not load submission code for the editor.'
      );
    } finally {
      setOpeningId(null);
    }
  };

  const loginHref = `/login?redirect=${encodeURIComponent(`/problems/${problemId}`)}`;

  if (!user || authRequired) {
    return (
      <Box
        sx={{ textAlign: 'center', py: 5, px: 2 }}
        data-testid="problem-submissions-signin-prompt"
      >
        <LockOutlinedIcon sx={{ fontSize: 40, color: 'text.secondary', mb: 1.5 }} />
        <Typography variant="h6" fontWeight={600} gutterBottom>
          Sign in to view your submissions
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: 2.5, maxWidth: 360, mx: 'auto' }}
        >
          Your submission history is private. Sign in to inspect your past solutions and reuse code
          in the editor.
        </Typography>
        <Button
          component="a"
          href={loginHref}
          variant="contained"
          size="small"
          sx={{ textTransform: 'none', fontWeight: 600 }}
          data-testid="problem-submissions-signin-link"
        >
          Sign in
        </Button>
      </Box>
    );
  }

  if (selectedSubmission) {
    return (
      <Box data-testid="problem-submission-detail-panel">
        {detailLoading && (
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
            <CircularProgress size={16} />
            <Typography variant="caption" color="text.secondary">
              Loading full submission details…
            </Typography>
          </Stack>
        )}
        {detailError && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            {detailError}
          </Alert>
        )}
        <SubmissionDetailView
          submission={selectedSubmission}
          showProblemLink={false}
          detailPageHref={`/submissions/${encodeURIComponent(selectedSubmission.id)}`}
          onBack={() => {
            setSelectedSubmission(null);
            setDetailError(null);
          }}
          onOpenInEditor={onOpenInEditor}
        />
      </Box>
    );
  }

  return (
    <Stack spacing={2} data-testid="problem-submissions-tab">
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        gap={1}
      >
        <Typography variant="subtitle2" fontWeight={700}>
          My Submissions{total > 0 ? ` (${total})` : ''}
        </Typography>
        <Stack direction="row" spacing={1} alignItems="center">
          <Button
            size="small"
            variant="text"
            color="inherit"
            startIcon={<RefreshIcon fontSize="small" />}
            onClick={() => setReloadTick((tick) => tick + 1)}
            disabled={loading}
            sx={{ textTransform: 'none', fontWeight: 600 }}
            data-testid="problem-submissions-refresh"
          >
            Refresh
          </Button>
          <Button
            component="a"
            href={`/submissions?problemId=${encodeURIComponent(String(problemId))}`}
            size="small"
            variant="outlined"
            color="inherit"
            endIcon={<OpenInNewIcon fontSize="small" />}
            sx={{ textTransform: 'none', fontWeight: 600 }}
            data-testid="problem-submissions-all-link"
          >
            All submissions
          </Button>
        </Stack>
      </Stack>

      {error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => setReloadTick((tick) => tick + 1)}>
              Retry
            </Button>
          }
          data-testid="problem-submissions-error"
        >
          {error}
        </Alert>
      )}

      {loading ? (
        <Stack spacing={1.25} data-testid="problem-submissions-loading">
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} variant="rounded" height={68} />
          ))}
        </Stack>
      ) : items.length === 0 && !error ? (
        <Box
          sx={{ textAlign: 'center', py: 5, px: 2, color: 'text.secondary' }}
          data-testid="problem-submissions-empty"
        >
          <HistoryIcon sx={{ fontSize: 40, color: 'text.secondary', mb: 1.5 }} />
          <Typography variant="h6" fontWeight={600} color="text.primary" gutterBottom>
            No Submissions Yet
          </Typography>
          <Typography variant="body2">
            Submit your code to see your submission history for this problem here.
          </Typography>
        </Box>
      ) : (
        <Stack spacing={1.25} data-testid="problem-submissions-list">
          {items.map((submission) => {
            const statusMeta = getStatusDisplay(submission.status);
            const localDate = formatSubmissionDate(submission.submittedAt);
            const fullDate = formatSubmissionDate(submission.submittedAt, { includeSeconds: true });

            return (
              <Paper
                key={submission.id}
                elevation={0}
                sx={{
                  p: 1.5,
                  border: 1,
                  borderColor: 'var(--border)',
                  borderRadius: 2,
                  bgcolor: 'var(--card)',
                  transition: 'border-color 150ms ease',
                  '&:hover': {
                    borderColor: 'primary.main',
                  },
                }}
                data-testid={`problem-submission-row-${submission.id}`}
              >
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={1}
                  alignItems={{ xs: 'flex-start', sm: 'center' }}
                  justifyContent="space-between"
                >
                  <Stack spacing={0.5} sx={{ minWidth: 0 }}>
                    <Stack
                      direction="row"
                      spacing={1}
                      alignItems="center"
                      flexWrap="wrap"
                      useFlexGap
                    >
                      <Chip
                        label={statusMeta.label}
                        color={statusMeta.color}
                        size="small"
                        sx={{ fontWeight: 700, height: 22 }}
                      />
                      <Chip
                        label={formatLanguageLabel(submission.language)}
                        variant="outlined"
                        size="small"
                        sx={{ fontWeight: 600, height: 22 }}
                      />
                      <Typography variant="caption" color="text.secondary">
                        {formatTestSummary(submission.passedTests, submission.totalTests)} tests
                      </Typography>
                    </Stack>

                    <Stack
                      direction="row"
                      spacing={1.5}
                      alignItems="center"
                      flexWrap="wrap"
                      useFlexGap
                    >
                      <Typography variant="caption" color="text.secondary">
                        Runtime: {formatRuntime(submission.runtime)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Memory: {formatMemory(submission.memory)}
                      </Typography>
                      <Tooltip title={fullDate}>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          component="time"
                          dateTime={submission.submittedAt}
                        >
                          {localDate}
                        </Typography>
                      </Tooltip>
                    </Stack>
                  </Stack>

                  <Stack direction="row" spacing={0.75} alignItems="center" sx={{ flexShrink: 0 }}>
                    <Button
                      size="small"
                      variant="outlined"
                      color="inherit"
                      startIcon={<VisibilityOutlinedIcon fontSize="small" />}
                      onClick={() => handleSelectSubmission(submission)}
                      sx={{ textTransform: 'none', fontWeight: 600 }}
                      data-testid={`view-submission-${submission.id}`}
                    >
                      Details
                    </Button>
                    <Button
                      size="small"
                      variant="text"
                      color="primary"
                      startIcon={<TerminalIcon fontSize="small" />}
                      disabled={openingId === submission.id}
                      onClick={() => handleQuickOpenInEditor(submission)}
                      sx={{ textTransform: 'none', fontWeight: 600 }}
                      data-testid={`open-submission-${submission.id}`}
                    >
                      Open in editor
                    </Button>
                  </Stack>
                </Stack>
              </Paper>
            );
          })}
        </Stack>
      )}

      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1 }}>
          <Pagination
            count={totalPages}
            page={page}
            onChange={(_event, nextPage) => setPage(nextPage)}
            size="small"
            dataTestId="problem-submissions-pagination"
          />
        </Box>
      )}
    </Stack>
  );
}
