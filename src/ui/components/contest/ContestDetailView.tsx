import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Pagination from '@mui/material/Pagination';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { useCallback, useEffect, useState } from 'react';

import { Alert } from '../../../component-catalog/Alert/Alert';
import { Avatar } from '../../../component-catalog/Avatar/Avatar';
import { isApiError } from '../../../services/api/apiClient';
import authService from '../../../services/auth/authService.active';
import {
  AUTH_SIGN_IN_EVENT,
  AUTH_SIGN_OUT_EVENT,
} from '../../../services/auth/authService.constants';
import { contestsService } from '../../../services/contests/contestsService';
import ClientOnlyMuiProvider from '../../../style-library/ClientOnlyMuiProvider';

import { ContestCountdown } from './ContestCountdown';
import {
  CONTEST_DIFFICULTY_COLORS,
  CONTEST_STATUS_COLORS,
  CONTEST_STATUS_LABELS,
  formatContestDateTime,
} from './contestUtils';

import type {
  ContestDetail,
  LeaderboardResponse,
} from '../../../services/contests/contestsService.types';

export interface ContestDetailViewProps {
  initialContest: ContestDetail;
  initialLeaderboard?: LeaderboardResponse | null;
  initialLeaderboardError?: boolean;
}

function getInitials(name: string): string {
  const cleaned = name.trim();
  return cleaned ? cleaned.slice(0, 2).toUpperCase() : 'U';
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (isApiError(err) && err.message) return err.message;
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

/**
 * Interactive contest detail view with timezone schedule, countdown, registration,
 * contest problems, and paginated leaderboard.
 */
export function ContestDetailContent({
  initialContest,
  initialLeaderboard = null,
  initialLeaderboardError = false,
}: ContestDetailViewProps) {
  const [mounted, setMounted] = useState(false);
  const [contest, setContest] = useState<ContestDetail>(initialContest);
  const [leaderboard, setLeaderboard] = useState<LeaderboardResponse | null>(initialLeaderboard);
  const [leaderboardPage, setLeaderboardPage] = useState<number>(
    initialLeaderboard?.meta.currentPage ?? 1
  );
  const [leaderboardLoading, setLeaderboardLoading] = useState<boolean>(false);
  const [leaderboardError, setLeaderboardError] = useState<boolean>(initialLeaderboardError);

  const [registerSaving, setRegisterSaving] = useState<boolean>(false);
  const [registerError, setRegisterError] = useState<string | null>(null);
  const [registerSuccess, setRegisterSuccess] = useState<string | null>(null);
  const [requiresSignIn, setRequiresSignIn] = useState<boolean>(false);

  const refreshContest = useCallback(async () => {
    try {
      const updated = await contestsService.getContestById(initialContest.id);
      if (updated && updated.id) {
        setContest(updated);
      }
    } catch {
      // Keep current contest state when background refresh fails.
    }
  }, [initialContest.id]);

  const loadLeaderboardPage = useCallback(
    async (page: number) => {
      setLeaderboardLoading(true);
      setLeaderboardError(false);
      try {
        const next = await contestsService.getLeaderboard(contest.id, page);
        setLeaderboard(next);
        setLeaderboardPage(next.meta?.currentPage ?? page);
      } catch {
        setLeaderboardError(true);
      } finally {
        setLeaderboardLoading(false);
      }
    },
    [contest.id]
  );

  useEffect(() => {
    setMounted(true);

    let cancelled = false;
    async function hydrateSessionContest() {
      try {
        const session = await authService.hydrateFromServer();
        if (cancelled || !session) return;
        const fresh = await contestsService.getContestById(initialContest.id);
        if (!cancelled) setContest(fresh);
      } catch {
        // Ignore silent auth check failures.
      }
    }

    void hydrateSessionContest();

    function handleAuthChange() {
      setRequiresSignIn(false);
      void refreshContest();
    }

    window.addEventListener(AUTH_SIGN_IN_EVENT, handleAuthChange);
    window.addEventListener(AUTH_SIGN_OUT_EVENT, handleAuthChange);
    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_SIGN_IN_EVENT, handleAuthChange);
      window.removeEventListener(AUTH_SIGN_OUT_EVENT, handleAuthChange);
    };
  }, [initialContest.id, refreshContest]);

  const handleRegistrationToggle = async () => {
    if (contest.status !== 'upcoming') return;

    setRegisterSaving(true);
    setRegisterError(null);
    setRegisterSuccess(null);
    setRequiresSignIn(false);

    const leaving = Boolean(contest.isRegistered);

    try {
      if (leaving) {
        await contestsService.leaveContest(contest.id);
      } else {
        await contestsService.joinContest(contest.id);
      }
      setContest((prev) => ({
        ...prev,
        isRegistered: !leaving,
        participantsCount:
          prev.participantsCount !== undefined
            ? Math.max(0, prev.participantsCount + (leaving ? -1 : 1))
            : prev.participantsCount,
      }));
      setRegisterSuccess(
        leaving ? 'Registration cancelled.' : 'You are registered for this contest.'
      );
    } catch (err) {
      if (isApiError(err) && err.status === 401) {
        setRequiresSignIn(true);
      } else {
        setRegisterError(getErrorMessage(err, 'Could not update contest registration.'));
        await refreshContest();
      }
    } finally {
      setRegisterSaving(false);
    }
  };

  const canModifyRegistration = contest.status === 'upcoming';
  const leaderboardEntries = leaderboard?.entries ?? [];
  const leaderboardPageCount = Math.max(1, leaderboard?.meta?.pageCount ?? 1);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box>
        <Button
          component="a"
          href="/contest"
          size="small"
          startIcon={<ArrowBackOutlinedIcon fontSize="small" />}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Back to Contests
        </Button>
      </Box>

      {/* Contest Header Card */}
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
          <Box sx={{ flex: 1, minWidth: 260 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 1 }}>
              <Chip
                label={CONTEST_STATUS_LABELS[contest.status]}
                size="small"
                color={CONTEST_STATUS_COLORS[contest.status]}
                variant={contest.status === 'past' ? 'outlined' : 'filled'}
              />
              <ContestCountdown contest={contest} onElapsed={() => void refreshContest()} />
              {contest.isRegistered && (
                <Chip label="Registered" size="small" color="success" variant="outlined" />
              )}
            </Box>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 1 }}>
              {contest.title}
            </Typography>
            <Typography variant="body1" sx={{ color: 'var(--muted-foreground)' }}>
              {contest.description?.trim() || 'No contest description provided.'}
            </Typography>
          </Box>

          {canModifyRegistration && (
            <Button
              variant={contest.isRegistered ? 'outlined' : 'contained'}
              color={contest.isRegistered ? 'inherit' : 'primary'}
              disabled={registerSaving}
              onClick={handleRegistrationToggle}
              sx={{ textTransform: 'none', fontWeight: 600 }}
            >
              {registerSaving ? 'Updating...' : contest.isRegistered ? 'Unregister' : 'Register'}
            </Button>
          )}
        </Box>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, mt: 2.5 }}>
          <Box
            sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'var(--muted-foreground)' }}
          >
            <CalendarTodayOutlinedIcon fontSize="small" aria-hidden="true" />
            <Typography variant="body2">
              {formatContestDateTime(contest.startTime, mounted)} –{' '}
              {formatContestDateTime(contest.endTime, mounted)}
            </Typography>
          </Box>
          {contest.participantsCount !== undefined && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                color: 'var(--muted-foreground)',
              }}
            >
              <GroupOutlinedIcon fontSize="small" aria-hidden="true" />
              <Typography variant="body2">{contest.participantsCount} participants</Typography>
            </Box>
          )}
          {contest.userRank !== undefined && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'var(--primary)' }}>
              <EmojiEventsOutlinedIcon fontSize="small" aria-hidden="true" />
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                Your rank: #{contest.userRank}
              </Typography>
            </Box>
          )}
        </Box>

        {requiresSignIn && (
          <Box sx={{ mt: 2 }}>
            <Alert severity="warning" title="Sign in required">
              <Box component="span" sx={{ display: 'block', mb: 1.5 }}>
                Sign in to register or manage your contest participation.
              </Box>
              <Button
                variant="contained"
                size="small"
                href={`/login?redirect=/contest/${contest.id}`}
              >
                Sign in
              </Button>
            </Alert>
          </Box>
        )}

        {registerError && (
          <Box sx={{ mt: 2 }}>
            <Alert severity="error" title="Registration error">
              {registerError}
            </Alert>
          </Box>
        )}

        {registerSuccess && (
          <Box sx={{ mt: 2 }}>
            <Alert severity="success" title="Registration updated">
              {registerSuccess}
            </Alert>
          </Box>
        )}
      </Paper>

      {/* Contest Problems */}
      <Paper
        variant="outlined"
        sx={{ p: 3, bgcolor: 'var(--card)', borderColor: 'var(--border)', borderRadius: 2 }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
          Contest Problems ({contest.problems.length})
        </Typography>

        {contest.problems.length === 0 ? (
          <Alert severity="info" title="Problems unavailable">
            {contest.status === 'upcoming'
              ? 'Problems remain hidden until the contest starts.'
              : 'No problems are listed for this contest.'}
          </Alert>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
            {contest.problems.map((problem) => (
              <Box
                key={problem.id}
                data-testid={`contest-problem-${problem.id}`}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 1.5,
                  p: 1.5,
                  borderRadius: 1.5,
                  border: '1px solid var(--border)',
                  bgcolor: 'var(--background)',
                }}
              >
                <Typography
                  component="a"
                  href={`/contest/${contest.id}/problems/${problem.id}`}
                  variant="body1"
                  sx={{
                    fontWeight: 600,
                    color: 'var(--foreground)',
                    textDecoration: 'none',
                    '&:hover': { textDecoration: 'underline' },
                  }}
                >
                  {problem.id}. {problem.title}
                </Typography>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Chip
                    label={problem.difficulty}
                    size="small"
                    color={CONTEST_DIFFICULTY_COLORS[problem.difficulty]}
                    variant="outlined"
                  />
                  <Chip label={`${problem.score} pts`} size="small" variant="outlined" />
                  <Button
                    component="a"
                    href={`/contest/${contest.id}/problems/${problem.id}`}
                    size="small"
                    variant="outlined"
                    endIcon={<OpenInNewOutlinedIcon fontSize="small" />}
                    sx={{ textTransform: 'none' }}
                  >
                    Open
                  </Button>
                </Box>
              </Box>
            ))}
          </Box>
        )}
      </Paper>

      {/* Leaderboard */}
      <Paper
        variant="outlined"
        sx={{ p: 3, bgcolor: 'var(--card)', borderColor: 'var(--border)', borderRadius: 2 }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1,
            mb: 2,
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Leaderboard
          </Typography>
          {contest.userRank !== undefined && (
            <Chip
              label={`Your rank: #${contest.userRank}`}
              size="small"
              color="primary"
              variant="outlined"
            />
          )}
        </Box>

        {leaderboardLoading ? (
          <Box
            data-testid="leaderboard-loading"
            sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}
          >
            {Array.from({ length: 4 }, (_, idx) => (
              <Skeleton key={idx} variant="rounded" height={44} />
            ))}
          </Box>
        ) : leaderboardError ? (
          <Alert severity="error" title="Could not load leaderboard">
            <Box component="span" sx={{ display: 'block', mb: 1.5 }}>
              Unable to retrieve contest standings right now.
            </Box>
            <Button
              variant="outlined"
              size="small"
              onClick={() => void loadLeaderboardPage(leaderboardPage)}
            >
              Retry
            </Button>
          </Alert>
        ) : leaderboardEntries.length === 0 ? (
          <Alert severity="info" title="No leaderboard entries yet">
            Standings will appear once participants submit solutions.
          </Alert>
        ) : (
          <>
            <Box sx={{ overflowX: 'auto' }}>
              <Table size="small" aria-label="Contest leaderboard">
                <TableHead>
                  <TableRow>
                    <TableCell>Rank</TableCell>
                    <TableCell>Participant</TableCell>
                    <TableCell align="right">Score</TableCell>
                    <TableCell align="right">Finish Time</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {leaderboardEntries.map((entry) => (
                    <TableRow key={`${entry.rank}-${entry.userId}`}>
                      <TableCell sx={{ fontWeight: 700 }}>#{entry.rank}</TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                          <Avatar
                            size="sm"
                            variant="default"
                            src={entry.avatarUrl}
                            alt={entry.username}
                          >
                            {getInitials(entry.username)}
                          </Avatar>
                          <Typography
                            component="a"
                            href={`/profile/${entry.userId}`}
                            variant="body2"
                            sx={{
                              fontWeight: 600,
                              color: 'var(--foreground)',
                              textDecoration: 'none',
                              '&:hover': { textDecoration: 'underline' },
                            }}
                          >
                            {entry.username}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>
                        {entry.score}
                      </TableCell>
                      <TableCell align="right" sx={{ color: 'var(--muted-foreground)' }}>
                        {entry.finishTime ? formatContestDateTime(entry.finishTime, mounted) : '—'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>

            {leaderboardPageCount > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                <Pagination
                  count={leaderboardPageCount}
                  page={leaderboardPage}
                  onChange={(_event, nextPage) => void loadLeaderboardPage(nextPage)}
                  color="primary"
                  aria-label="Leaderboard pagination"
                />
              </Box>
            )}
          </>
        )}
      </Paper>
    </Box>
  );
}

/**
 * Interactive contest detail island wrapped in ClientOnlyMuiProvider.
 */
export default function ContestDetailView(props: ContestDetailViewProps) {
  return (
    <ClientOnlyMuiProvider>
      <ContestDetailContent {...props} />
    </ClientOnlyMuiProvider>
  );
}
