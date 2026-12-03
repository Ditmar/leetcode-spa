import ClearIcon from '@mui/icons-material/Clear';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Pagination from '@mui/material/Pagination';
import Paper from '@mui/material/Paper';
import Select from '@mui/material/Select';
import Skeleton from '@mui/material/Skeleton';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Alert } from '../../../component-catalog/Alert/Alert';
import { isApiError } from '../../../services/api/apiClient';
import authService from '../../../services/auth/authService.active';
import {
  AUTH_SIGN_IN_EVENT,
  AUTH_SIGN_OUT_EVENT,
} from '../../../services/auth/authService.constants';
import { submissionsService } from '../../../services/submissions/submissionsService';
import {
  ALLOWED_LANGUAGES,
  ExecutionStatus,
} from '../../../services/submissions/submissionsService.constants';
import ClientOnlyMuiProvider from '../../../style-library/ClientOnlyMuiProvider';

import {
  LANGUAGE_LABELS,
  SUBMISSIONS_PAGE_LIMIT,
  SUBMISSION_STATUS_COLORS,
  SUBMISSION_STATUS_LABELS,
  buildSubmissionSearchQuery,
  formatSubmissionDateTime,
  saveEditorDraft,
} from './submissionsUtils';

import type { AllowedLanguage } from '../../../services/submissions/submissionsService.constants';
import type {
  Submission,
  SubmissionFilters,
  SubmissionListResponse,
} from '../../../services/submissions/submissionsService.types';

export interface SubmissionsViewProps {
  initialResponse?: SubmissionListResponse | null;
  initialFilters?: SubmissionFilters;
  initialUnauthenticated?: boolean;
}

const DEFAULT_FILTERS: SubmissionFilters = {
  page: 1,
  limit: SUBMISSIONS_PAGE_LIMIT,
};

const EMPTY_RESPONSE: SubmissionListResponse = {
  items: [],
  page: 1,
  limit: SUBMISSIONS_PAGE_LIMIT,
  total: 0,
  totalPages: 0,
};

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

function syncUrlFilters(filters: SubmissionFilters): void {
  if (typeof window === 'undefined') return;
  const query = buildSubmissionSearchQuery(filters);
  const nextUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname;
  window.history.replaceState(null, '', nextUrl);
}

/**
 * Interactive submissions history view with URL-persisted filters, pagination,
 * local timezone timestamps, and client session recovery.
 */
export function SubmissionsContent({
  initialResponse = null,
  initialFilters = DEFAULT_FILTERS,
  initialUnauthenticated = false,
}: SubmissionsViewProps) {
  const [mounted, setMounted] = useState(false);
  const [data, setData] = useState<SubmissionListResponse>(initialResponse ?? EMPTY_RESPONSE);
  const [filters, setFilters] = useState<SubmissionFilters>(initialFilters);
  const [problemIdInput, setProblemIdInput] = useState<string>(
    initialFilters.problemId !== undefined ? String(initialFilters.problemId) : ''
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [unauthenticated, setUnauthenticated] = useState<boolean>(initialUnauthenticated);

  const requestIdRef = useRef<number>(0);

  const fetchHistory = useCallback(async (nextFilters: SubmissionFilters) => {
    const reqId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    setUnauthenticated(false);

    try {
      const response = await submissionsService.getHistory({
        ...nextFilters,
        limit: nextFilters.limit ?? SUBMISSIONS_PAGE_LIMIT,
      });
      if (reqId !== requestIdRef.current) return;
      setData(response ?? EMPTY_RESPONSE);
    } catch (err) {
      if (reqId !== requestIdRef.current) return;
      if (getHttpStatus(err) === 401) {
        setUnauthenticated(true);
        setData(EMPTY_RESPONSE);
      } else {
        setError('Unable to load submissions history right now.');
      }
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    setMounted(true);

    let cancelled = false;
    async function hydrateIfNeeded() {
      if (!initialUnauthenticated && initialResponse !== null) return;
      const initialReqId = requestIdRef.current;
      try {
        const session = await authService.hydrateFromServer();
        if (cancelled || initialReqId !== requestIdRef.current) return;
        if (!session) {
          setUnauthenticated(true);
          return;
        }
        await fetchHistory(initialFilters);
      } catch {
        if (!cancelled && initialReqId === requestIdRef.current) {
          setUnauthenticated(true);
        }
      }
    }

    void hydrateIfNeeded();

    return () => {
      cancelled = true;
    };
  }, [fetchHistory, initialFilters, initialResponse, initialUnauthenticated]);

  useEffect(() => {
    function handleSignIn() {
      void fetchHistory(filters);
    }

    function handleSignOut() {
      requestIdRef.current++;
      setData(EMPTY_RESPONSE);
      setUnauthenticated(true);
    }

    window.addEventListener(AUTH_SIGN_IN_EVENT, handleSignIn);
    window.addEventListener(AUTH_SIGN_OUT_EVENT, handleSignOut);
    return () => {
      window.removeEventListener(AUTH_SIGN_IN_EVENT, handleSignIn);
      window.removeEventListener(AUTH_SIGN_OUT_EVENT, handleSignOut);
    };
  }, [fetchHistory, filters]);

  const applyFilters = (nextFilters: SubmissionFilters) => {
    setFilters(nextFilters);
    syncUrlFilters(nextFilters);
    void fetchHistory(nextFilters);
  };

  const handleProblemFilterSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = Number(problemIdInput.trim());
    const nextFilters: SubmissionFilters = {
      ...filters,
      page: 1,
      limit: SUBMISSIONS_PAGE_LIMIT,
    };
    if (problemIdInput.trim() && Number.isInteger(parsed) && parsed > 0) {
      nextFilters.problemId = parsed;
    } else {
      delete nextFilters.problemId;
    }
    applyFilters(nextFilters);
  };

  const handleLanguageChange = (value: string) => {
    const nextFilters: SubmissionFilters = {
      ...filters,
      page: 1,
      limit: SUBMISSIONS_PAGE_LIMIT,
    };
    if (value) {
      nextFilters.language = value as AllowedLanguage;
    } else {
      delete nextFilters.language;
    }
    applyFilters(nextFilters);
  };

  const handleStatusChange = (value: string) => {
    const nextFilters: SubmissionFilters = {
      ...filters,
      page: 1,
      limit: SUBMISSIONS_PAGE_LIMIT,
    };
    if (value) {
      nextFilters.status = value as ExecutionStatus;
    } else {
      delete nextFilters.status;
    }
    applyFilters(nextFilters);
  };

  const handleResetFilters = () => {
    setProblemIdInput('');
    applyFilters(DEFAULT_FILTERS);
  };

  const handleOpenInEditor = (submission: Submission) => {
    saveEditorDraft(submission.problemId, {
      code: submission.code,
      language: submission.language,
      submissionId: submission.id,
    });
  };

  const hasActiveFilters = Boolean(
    filters.problemId !== undefined || filters.language || filters.status
  );
  const items = data.items ?? [];
  const totalPages = Math.max(1, data.totalPages ?? 1);
  const currentPage = filters.page ?? data.page ?? 1;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <HistoryOutlinedIcon color="primary" fontSize="large" aria-hidden="true" />
        <Box>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
            My Submissions
          </Typography>
          <Typography variant="body2" sx={{ color: 'var(--muted-foreground)' }}>
            Review your past submissions, filter by problem or outcome, and reopen code in the
            editor.
          </Typography>
        </Box>
      </Box>

      {unauthenticated ? (
        <Alert severity="info" title="Sign in required">
          <Box component="span" sx={{ display: 'block', mb: 1.5 }}>
            Sign in to view your personal submission history.
          </Box>
          <Button variant="contained" size="small" href="/login?redirect=/submissions">
            Sign in
          </Button>
        </Alert>
      ) : (
        <>
          {/* Filters */}
          <Paper
            variant="outlined"
            sx={{
              p: 2,
              bgcolor: 'var(--card)',
              borderColor: 'var(--border)',
              borderRadius: 2,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <Box
              component="form"
              onSubmit={handleProblemFilterSubmit}
              sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
            >
              <TextField
                size="small"
                type="number"
                label="Problem ID"
                value={problemIdInput}
                onChange={(e) => setProblemIdInput(e.target.value)}
                inputProps={{ min: 1 }}
                sx={{ width: 140 }}
              />
              <Button type="submit" size="small" variant="outlined">
                Apply
              </Button>
            </Box>

            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel id="submissions-language-label">Language</InputLabel>
              <Select
                labelId="submissions-language-label"
                label="Language"
                value={filters.language ?? ''}
                onChange={(e) => handleLanguageChange(e.target.value)}
              >
                <MenuItem value="">All languages</MenuItem>
                {ALLOWED_LANGUAGES.map((lang) => (
                  <MenuItem key={lang} value={lang}>
                    {LANGUAGE_LABELS[lang]}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 190 }}>
              <InputLabel id="submissions-status-label">Status</InputLabel>
              <Select
                labelId="submissions-status-label"
                label="Status"
                value={filters.status ?? ''}
                onChange={(e) => handleStatusChange(e.target.value)}
              >
                <MenuItem value="">All statuses</MenuItem>
                {Object.values(ExecutionStatus).map((status) => (
                  <MenuItem key={status} value={status}>
                    {SUBMISSION_STATUS_LABELS[status]}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {hasActiveFilters && (
              <Button
                size="small"
                variant="text"
                startIcon={<ClearIcon fontSize="small" />}
                onClick={handleResetFilters}
              >
                Clear filters
              </Button>
            )}
          </Paper>

          {loading ? (
            <Box
              data-testid="submissions-loading"
              sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}
            >
              {Array.from({ length: 5 }, (_, idx) => (
                <Skeleton key={idx} variant="rounded" height={52} />
              ))}
            </Box>
          ) : error ? (
            <Alert severity="error" title="Could not load submissions">
              <Box component="span" sx={{ display: 'block', mb: 1.5 }}>
                {error}
              </Box>
              <Button variant="outlined" size="small" onClick={() => void fetchHistory(filters)}>
                Retry
              </Button>
            </Alert>
          ) : items.length === 0 ? (
            <Alert severity="info" title="No submissions found">
              <Box component="span" sx={{ display: 'block', mb: hasActiveFilters ? 1.5 : 0 }}>
                {hasActiveFilters
                  ? 'No submissions match the current filters.'
                  : 'You have not submitted any solutions yet.'}
              </Box>
              {hasActiveFilters && (
                <Button variant="outlined" size="small" onClick={handleResetFilters}>
                  Reset filters
                </Button>
              )}
            </Alert>
          ) : (
            <>
              <Paper
                variant="outlined"
                sx={{
                  bgcolor: 'var(--card)',
                  borderColor: 'var(--border)',
                  borderRadius: 2,
                  overflowX: 'auto',
                }}
              >
                <Table size="small" aria-label="Submissions history">
                  <TableHead>
                    <TableRow>
                      <TableCell>Problem</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Language</TableCell>
                      <TableCell>Tests</TableCell>
                      <TableCell>Runtime</TableCell>
                      <TableCell>Submitted</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {items.map((submission) => (
                      <TableRow key={submission.id} data-testid={`submission-row-${submission.id}`}>
                        <TableCell>
                          <Typography
                            component="a"
                            href={`/problems/${submission.problemId}`}
                            variant="body2"
                            sx={{
                              fontWeight: 600,
                              color: 'var(--foreground)',
                              textDecoration: 'none',
                              '&:hover': { textDecoration: 'underline' },
                            }}
                          >
                            Problem #{submission.problemId}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={SUBMISSION_STATUS_LABELS[submission.status] ?? submission.status}
                            size="small"
                            color={SUBMISSION_STATUS_COLORS[submission.status] ?? 'default'}
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={LANGUAGE_LABELS[submission.language] ?? submission.language}
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          {submission.passedTests}/{submission.totalTests}
                        </TableCell>
                        <TableCell>
                          {submission.runtime !== undefined ? `${submission.runtime} ms` : '—'}
                        </TableCell>
                        <TableCell sx={{ color: 'var(--muted-foreground)' }}>
                          {formatSubmissionDateTime(submission.submittedAt, mounted)}
                        </TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: 'inline-flex', gap: 1 }}>
                            <Button
                              component="a"
                              href={`/submissions/${submission.id}`}
                              size="small"
                              variant="outlined"
                              sx={{ textTransform: 'none' }}
                            >
                              Details
                            </Button>
                            <Button
                              component="a"
                              href={`/problems/${submission.problemId}?submissionId=${encodeURIComponent(submission.id)}`}
                              size="small"
                              variant="contained"
                              endIcon={<OpenInNewOutlinedIcon fontSize="small" />}
                              onClick={() => handleOpenInEditor(submission)}
                              sx={{ textTransform: 'none' }}
                            >
                              Open in editor
                            </Button>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Paper>

              {totalPages > 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                  <Pagination
                    count={totalPages}
                    page={currentPage}
                    onChange={(_event, nextPage) =>
                      applyFilters({ ...filters, page: nextPage, limit: SUBMISSIONS_PAGE_LIMIT })
                    }
                    color="primary"
                    aria-label="Submissions pagination"
                  />
                </Box>
              )}
            </>
          )}
        </>
      )}
    </Box>
  );
}

/**
 * Interactive submissions history island wrapped in ClientOnlyMuiProvider.
 */
export default function SubmissionsView(props: SubmissionsViewProps) {
  return (
    <ClientOnlyMuiProvider>
      <SubmissionsContent {...props} />
    </ClientOnlyMuiProvider>
  );
}
