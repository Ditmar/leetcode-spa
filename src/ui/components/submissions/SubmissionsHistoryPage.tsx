import CloseIcon from '@mui/icons-material/Close';
import FilterListOffIcon from '@mui/icons-material/FilterListOff';
import HistoryIcon from '@mui/icons-material/History';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import RefreshIcon from '@mui/icons-material/Refresh';
import TerminalIcon from '@mui/icons-material/Terminal';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import IconButton from '@mui/material/IconButton';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Select from '@mui/material/Select';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useCallback, useEffect, useMemo, useState } from 'react';

import Pagination from '../../../component-catalog/Pagination/Pagination';
import { AUTH_SIGN_OUT_EVENT } from '../../../services/auth/authService.constants';
import { problemsService } from '../../../services/problems/problemsService';
import { submissionsService } from '../../../services/submissions/submissionsService';
import {
  ALLOWED_LANGUAGES,
  type AllowedLanguage,
  type ExecutionStatus,
} from '../../../services/submissions/submissionsService.constants';
import { SubmissionServiceError } from '../../../services/submissions/submissionsService.errors';
import ClientOnlyMuiProvider from '../../../style-library/ClientOnlyMuiProvider';

import SubmissionDetailView from './SubmissionDetailView';
import { buildOpenInEditorUrl, saveSubmissionDraft } from './submissionDraftBridge';
import {
  DEFAULT_SUBMISSIONS_LIMIT,
  DEFAULT_SUBMISSIONS_PAGE,
  hasActiveSubmissionFilters,
  parseSubmissionFiltersFromSearch,
  serializeSubmissionFiltersToSearch,
  SUBMISSIONS_LIMIT_OPTIONS,
  toApiSubmissionFilters,
  type SubmissionUrlFilters,
} from './submissionFiltersUrl';
import {
  ALL_EXECUTION_STATUSES,
  formatLanguageLabel,
  formatMemory,
  formatRuntime,
  formatSubmissionDate,
  formatTestSummary,
  getStatusDisplay,
} from './submissionFormatters';

import type { Problem } from '../../../services/problems/problemsService.types';
import type { Submission } from '../../../services/submissions/submissionsService.types';
import type { SelectChangeEvent } from '@mui/material/Select';

export interface SubmissionsHistoryPageProps {
  initialSearch?: string;
  navigate?: (url: string) => void;
}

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

export function SubmissionsHistoryView({
  initialSearch,
  navigate = (url: string) => {
    window.location.assign(url);
  },
}: SubmissionsHistoryPageProps) {
  const [filters, setFilters] = useState<SubmissionUrlFilters>(() => {
    const search =
      initialSearch !== undefined
        ? initialSearch
        : typeof window !== 'undefined'
          ? window.location.search
          : '';
    return parseSubmissionFiltersFromSearch(search);
  });

  const [problems, setProblems] = useState<Problem[]>([]);
  const [items, setItems] = useState<Submission[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authRequired, setAuthRequired] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  const [detailSubmission, setDetailSubmission] = useState<Submission | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);

  const problemsMap = useMemo(() => {
    const map = new Map<string, Problem>();
    for (const problem of problems) {
      map.set(String(problem.id), problem);
    }
    return map;
  }, [problems]);

  const updateFilters = useCallback((next: SubmissionUrlFilters) => {
    setFilters(next);
    if (typeof window !== 'undefined') {
      const nextSearch = serializeSubmissionFiltersToSearch(next);
      const targetUrl = `${window.location.pathname}${nextSearch}`;
      if (`${window.location.pathname}${window.location.search}` !== targetUrl) {
        window.history.pushState(null, '', targetUrl);
      }
    }
  }, []);

  // Sync when user uses browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      setFilters(parseSubmissionFiltersFromSearch(window.location.search));
    };

    const handleSignOut = () => {
      setItems([]);
      setTotal(0);
      setTotalPages(1);
      setDetailOpen(false);
      setDetailSubmission(null);
      setAuthRequired(true);
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener(AUTH_SIGN_OUT_EVENT, handleSignOut);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener(AUTH_SIGN_OUT_EVENT, handleSignOut);
    };
  }, []);

  // Load problems list for filter dropdown and problem titles
  useEffect(() => {
    const controller = new AbortController();

    problemsService
      .getProblems({ page: 1, pageSize: 100 }, { signal: controller.signal })
      .then((response) => {
        if (controller.signal.aborted) return;
        setProblems(response?.data ?? []);
      })
      .catch(() => {
        // Problem titles are optional; fallback to Problem #id
      });

    return () => {
      controller.abort();
    };
  }, []);

  // Fetch filtered, paginated submissions
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setAuthRequired(false);

    submissionsService
      .getHistory(toApiSubmissionFilters(filters), controller.signal)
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
          setTotal(0);
          setTotalPages(1);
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
  }, [filters, reloadTick]);

  const handleProblemFilterChange = (event: SelectChangeEvent<string>) => {
    const value = event.target.value.trim();
    updateFilters({
      ...filters,
      problemId: value || undefined,
      page: DEFAULT_SUBMISSIONS_PAGE,
    });
  };

  const handleLanguageFilterChange = (event: SelectChangeEvent<string>) => {
    const value = event.target.value;
    updateFilters({
      ...filters,
      language: value ? (value as AllowedLanguage) : undefined,
      page: DEFAULT_SUBMISSIONS_PAGE,
    });
  };

  const handleStatusFilterChange = (event: SelectChangeEvent<string>) => {
    const value = event.target.value;
    updateFilters({
      ...filters,
      status: value ? (value as ExecutionStatus) : undefined,
      page: DEFAULT_SUBMISSIONS_PAGE,
    });
  };

  const handleClearFilters = () => {
    updateFilters({
      page: DEFAULT_SUBMISSIONS_PAGE,
      limit: DEFAULT_SUBMISSIONS_LIMIT,
    });
  };

  const handlePageChange = (_event: React.ChangeEvent<unknown>, nextPage: number) => {
    updateFilters({ ...filters, page: nextPage });
  };

  const handleRowsPerPageChange = (event: SelectChangeEvent<number>) => {
    const nextLimit = Number(event.target.value);
    updateFilters({
      ...filters,
      limit: Number.isFinite(nextLimit) ? nextLimit : DEFAULT_SUBMISSIONS_LIMIT,
      page: DEFAULT_SUBMISSIONS_PAGE,
    });
  };

  const handleOpenDetail = async (submission: Submission) => {
    setDetailOpen(true);
    setDetailSubmission(submission);
    setDetailError(null);
    setDetailLoading(true);

    try {
      const fullSubmission = await submissionsService.getById(submission.id);
      setDetailSubmission(fullSubmission);
    } catch (err: unknown) {
      if (isUnauthorizedError(err)) {
        setDetailOpen(false);
        setDetailSubmission(null);
        setItems([]);
        setAuthRequired(true);
        return;
      }
      if (!submission.code) {
        setDetailError(
          err instanceof Error && err.message
            ? err.message
            : 'Could not load full submission details.'
        );
      }
    } finally {
      setDetailLoading(false);
    }
  };

  const handleOpenInEditor = async (submission: Submission) => {
    if (submission.code) {
      saveSubmissionDraft(submission.problemId, submission.language, submission.code);
      navigate(
        buildOpenInEditorUrl({
          problemId: submission.problemId,
          submissionId: submission.id,
          language: submission.language,
        })
      );
      return;
    }

    setOpeningId(submission.id);
    try {
      const full = await submissionsService.getById(submission.id);
      saveSubmissionDraft(full.problemId, full.language, full.code);
      navigate(
        buildOpenInEditorUrl({
          problemId: full.problemId,
          submissionId: full.id,
          language: full.language,
        })
      );
    } catch (err: unknown) {
      if (isUnauthorizedError(err)) {
        setItems([]);
        setAuthRequired(true);
        return;
      }
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Could not open this submission in the editor.'
      );
    } finally {
      setOpeningId(null);
    }
  };

  const hasFilters = hasActiveSubmissionFilters(filters);
  const rangeStart = total === 0 ? 0 : (filters.page - 1) * filters.limit + 1;
  const rangeEnd = Math.min(filters.page * filters.limit, total);
  const currentSearch = serializeSubmissionFiltersToSearch(filters);
  const loginHref = `/login?redirect=${encodeURIComponent(`/submissions${currentSearch}`)}`;

  const showFallbackProblemOption =
    filters.problemId !== undefined && !problemsMap.has(filters.problemId);

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 }, minHeight: 'calc(100vh - 140px)' }}>
      <Stack spacing={3} data-testid="submissions-history-page">
        {/* Page Header */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          justifyContent="space-between"
        >
          <Box>
            <Typography variant="h4" component="h1" fontWeight={700} gutterBottom>
              My Submissions
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Review your past code submissions, inspect test results, and reopen previous solutions
              in the editor. Dates are displayed in your local time zone.
            </Typography>
          </Box>
          <Button
            variant="outlined"
            color="inherit"
            size="small"
            startIcon={<RefreshIcon fontSize="small" />}
            onClick={() => setReloadTick((tick) => tick + 1)}
            disabled={loading}
            sx={{ textTransform: 'none', fontWeight: 600, flexShrink: 0 }}
            data-testid="submissions-refresh-button"
          >
            Refresh
          </Button>
        </Stack>

        {/* Filters Bar */}
        <Paper
          elevation={0}
          sx={{
            p: 2,
            border: 1,
            borderColor: 'var(--border)',
            borderRadius: 2,
            bgcolor: 'var(--card)',
          }}
        >
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            alignItems={{ xs: 'stretch', md: 'center' }}
          >
            <FormControl size="small" sx={{ minWidth: { xs: '100%', md: 220 } }}>
              <InputLabel id="filter-problem-label">Problem</InputLabel>
              <Select
                labelId="filter-problem-label"
                id="filter-problem-select"
                label="Problem"
                value={filters.problemId ?? ''}
                onChange={handleProblemFilterChange}
                data-testid="filter-problem-select"
              >
                <MenuItem value="">All problems</MenuItem>
                {showFallbackProblemOption && (
                  <MenuItem value={filters.problemId}>Problem #{filters.problemId}</MenuItem>
                )}
                {problems.map((problem) => (
                  <MenuItem key={problem.id} value={String(problem.id)}>
                    #{problem.id}. {problem.title}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: { xs: '100%', md: 180 } }}>
              <InputLabel id="filter-language-label">Language</InputLabel>
              <Select
                labelId="filter-language-label"
                id="filter-language-select"
                label="Language"
                value={filters.language ?? ''}
                onChange={handleLanguageFilterChange}
                data-testid="filter-language-select"
              >
                <MenuItem value="">All languages</MenuItem>
                {ALLOWED_LANGUAGES.map((lang) => (
                  <MenuItem key={lang} value={lang}>
                    {formatLanguageLabel(lang)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: { xs: '100%', md: 200 } }}>
              <InputLabel id="filter-status-label">Status</InputLabel>
              <Select
                labelId="filter-status-label"
                id="filter-status-select"
                label="Status"
                value={filters.status ?? ''}
                onChange={handleStatusFilterChange}
                data-testid="filter-status-select"
              >
                <MenuItem value="">All statuses</MenuItem>
                {ALL_EXECUTION_STATUSES.map((status) => (
                  <MenuItem key={status} value={status}>
                    {getStatusDisplay(status).label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {hasFilters && (
              <Button
                variant="text"
                color="inherit"
                size="small"
                startIcon={<FilterListOffIcon fontSize="small" />}
                onClick={handleClearFilters}
                data-testid="clear-filters-button"
                sx={{ textTransform: 'none', fontWeight: 600, alignSelf: { md: 'center' } }}
              >
                Clear filters
              </Button>
            )}
          </Stack>
        </Paper>

        {/* Main Content */}
        {authRequired ? (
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
            data-testid="submissions-auth-required"
          >
            <LockOutlinedIcon sx={{ fontSize: 44, color: 'text.secondary', mb: 1.5 }} />
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Sign in required
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
              Your session has ended. Sign in to view your personal submission history.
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
        ) : (
          <>
            {error && (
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
                data-testid="submissions-error-alert"
              >
                {error}
              </Alert>
            )}

            <Paper
              elevation={0}
              sx={{
                border: 1,
                borderColor: 'var(--border)',
                borderRadius: 2,
                bgcolor: 'var(--card)',
                overflow: 'hidden',
              }}
            >
              {loading ? (
                <Stack spacing={1.5} sx={{ p: 2.5 }} data-testid="submissions-loading">
                  {[0, 1, 2, 3, 4].map((row) => (
                    <Skeleton key={row} variant="rounded" height={48} />
                  ))}
                </Stack>
              ) : items.length === 0 && !error ? (
                <Box
                  sx={{ p: 6, textAlign: 'center', color: 'text.secondary' }}
                  data-testid="submissions-empty-state"
                >
                  <HistoryIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1.5 }} />
                  <Typography variant="h6" fontWeight={600} color="text.primary" gutterBottom>
                    {hasFilters ? 'No matching submissions' : 'No submissions yet'}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 2.5 }}>
                    {hasFilters
                      ? 'Try adjusting or clearing your filters to see more submissions.'
                      : 'Solve a problem and submit your code to start building your history.'}
                  </Typography>
                  {hasFilters ? (
                    <Button
                      variant="outlined"
                      onClick={handleClearFilters}
                      sx={{ textTransform: 'none', fontWeight: 600 }}
                    >
                      Clear filters
                    </Button>
                  ) : (
                    <Button
                      component="a"
                      href="/problems"
                      variant="contained"
                      sx={{ textTransform: 'none', fontWeight: 600 }}
                    >
                      Browse problems
                    </Button>
                  )}
                </Box>
              ) : (
                <TableContainer>
                  <Table aria-label="Submissions history table" size="medium">
                    <TableHead>
                      <TableRow sx={{ bgcolor: 'var(--muted)' }}>
                        <TableCell sx={{ fontWeight: 700 }}>Problem</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Language</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Runtime</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Memory</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Tests</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Submitted</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>
                          Actions
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {items.map((submission) => {
                        const statusMeta = getStatusDisplay(submission.status);
                        const problem = problemsMap.get(String(submission.problemId));
                        const localDate = formatSubmissionDate(submission.submittedAt);
                        const fullDate = formatSubmissionDate(submission.submittedAt, {
                          includeSeconds: true,
                        });

                        return (
                          <TableRow
                            key={submission.id}
                            hover
                            data-testid={`submission-row-${submission.id}`}
                          >
                            <TableCell>
                              <Button
                                component="a"
                                href={`/problems/${encodeURIComponent(String(submission.problemId))}`}
                                size="small"
                                variant="text"
                                sx={{
                                  textTransform: 'none',
                                  fontWeight: 600,
                                  p: 0,
                                  minWidth: 0,
                                  justifyContent: 'flex-start',
                                }}
                              >
                                {problem
                                  ? `#${submission.problemId}. ${problem.title}`
                                  : `Problem #${submission.problemId}`}
                              </Button>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={statusMeta.label}
                                color={statusMeta.color}
                                size="small"
                                sx={{ fontWeight: 700 }}
                              />
                            </TableCell>
                            <TableCell>{formatLanguageLabel(submission.language)}</TableCell>
                            <TableCell>{formatRuntime(submission.runtime)}</TableCell>
                            <TableCell>{formatMemory(submission.memory)}</TableCell>
                            <TableCell>
                              {formatTestSummary(submission.passedTests, submission.totalTests)}
                            </TableCell>
                            <TableCell>
                              <Tooltip title={fullDate}>
                                <Typography
                                  variant="body2"
                                  component="time"
                                  dateTime={submission.submittedAt}
                                  sx={{ whiteSpace: 'nowrap' }}
                                >
                                  {localDate}
                                </Typography>
                              </Tooltip>
                            </TableCell>
                            <TableCell align="right">
                              <Stack
                                direction="row"
                                spacing={0.75}
                                justifyContent="flex-end"
                                alignItems="center"
                              >
                                <Button
                                  size="small"
                                  variant="outlined"
                                  color="inherit"
                                  startIcon={<VisibilityOutlinedIcon fontSize="small" />}
                                  onClick={() => handleOpenDetail(submission)}
                                  data-testid={`inspect-submission-${submission.id}`}
                                  sx={{ textTransform: 'none', fontWeight: 600 }}
                                >
                                  Details
                                </Button>
                                <Button
                                  size="small"
                                  variant="text"
                                  color="primary"
                                  startIcon={<TerminalIcon fontSize="small" />}
                                  disabled={openingId === submission.id}
                                  onClick={() => handleOpenInEditor(submission)}
                                  data-testid={`reuse-submission-${submission.id}`}
                                  sx={{ textTransform: 'none', fontWeight: 600 }}
                                >
                                  Open in editor
                                </Button>
                              </Stack>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}

              {/* Footer / Pagination */}
              {!loading && total > 0 && (
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: { xs: 'column', md: 'row' },
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 2,
                    px: 2.5,
                    py: 1.5,
                    borderTop: 1,
                    borderColor: 'var(--border)',
                  }}
                >
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    data-testid="submissions-count"
                  >
                    Showing {rangeStart}–{rangeEnd} of {total}{' '}
                    {total === 1 ? 'submission' : 'submissions'}
                  </Typography>
                  <Pagination
                    count={totalPages}
                    page={filters.page}
                    onChange={handlePageChange}
                    rowsPerPage={filters.limit}
                    rowsPerPageOptions={[...SUBMISSIONS_LIMIT_OPTIONS]}
                    onRowsPerPageChange={handleRowsPerPageChange}
                    dataTestId="submissions-pagination"
                  />
                </Box>
              )}
            </Paper>
          </>
        )}
      </Stack>

      {/* Submission Detail Dialog */}
      <Dialog
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        maxWidth="md"
        fullWidth
        aria-labelledby="submission-detail-dialog-title"
        data-testid="submission-detail-dialog"
      >
        <DialogTitle
          id="submission-detail-dialog-title"
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: 1,
            borderColor: 'var(--border)',
          }}
        >
          <Typography variant="h6" component="span" fontWeight={700}>
            Submission Details
          </Typography>
          <IconButton
            aria-label="Close submission details"
            onClick={() => setDetailOpen(false)}
            size="small"
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ pt: 2.5 }}>
          {detailLoading && (
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
              <CircularProgress size={16} />
              <Typography variant="caption" color="text.secondary">
                Loading latest submission details…
              </Typography>
            </Stack>
          )}
          {detailError && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              {detailError}
            </Alert>
          )}
          {detailSubmission && (
            <SubmissionDetailView
              submission={detailSubmission}
              problemTitle={problemsMap.get(String(detailSubmission.problemId))?.title}
              detailPageHref={`/submissions/${encodeURIComponent(detailSubmission.id)}`}
              navigate={navigate}
            />
          )}
        </DialogContent>
      </Dialog>
    </Container>
  );
}

export default function SubmissionsHistoryPage(props: SubmissionsHistoryPageProps) {
  return (
    <ClientOnlyMuiProvider>
      <SubmissionsHistoryView {...props} />
    </ClientOnlyMuiProvider>
  );
}
