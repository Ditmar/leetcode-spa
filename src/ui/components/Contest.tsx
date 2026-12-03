import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Pagination from '@mui/material/Pagination';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Alert } from '../../component-catalog/Alert/Alert';
import { contestsService } from '../../services/contests/contestsService';
import ClientOnlyMuiProvider from '../../style-library/ClientOnlyMuiProvider';

import { ContestCard } from './contest/ContestCard';
import { CONTESTS_PAGE_SIZE } from './contest/contestLoader';
import { buildContestListQuery } from './contest/contestUtils';

import type {
  ContestListResponse,
  ContestStatus,
} from '../../services/contests/contestsService.types';
import type { SyntheticEvent } from 'react';

export interface ContestPageProps {
  initialResponse?: ContestListResponse;
  initialStatus?: ContestStatus;
  initialPage?: number;
  initialError?: string | null;
}

const EMPTY_RESPONSE: ContestListResponse = {
  contests: [],
  meta: {
    totalCount: 0,
    pageCount: 0,
    currentPage: 1,
    perPage: CONTESTS_PAGE_SIZE,
  },
};

function syncUrlQuery(status: ContestStatus, page: number) {
  if (typeof window === 'undefined') return;
  const query = buildContestListQuery({ status, page });
  const nextUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname;
  window.history.replaceState(null, '', nextUrl);
}

/**
 * Interactive Contests catalog view with status tabs and pagination.
 * Exported separately so unit tests can wrap it directly inside MuiThemeProvider.
 */
export function ContestListContent({
  initialResponse,
  initialStatus = 'active',
  initialPage = 1,
  initialError = null,
}: ContestPageProps) {
  const [data, setData] = useState<ContestListResponse>(initialResponse ?? EMPTY_RESPONSE);
  const [status, setStatus] = useState<ContestStatus>(initialStatus);
  const [page, setPage] = useState<number>(initialPage);
  const [loading, setLoading] = useState<boolean>(initialResponse === undefined && !initialError);
  const [error, setError] = useState<string | null>(initialError);
  const requestIdRef = useRef<number>(0);

  const loadContests = useCallback(async (nextStatus: ContestStatus, nextPage: number) => {
    const reqId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const response = await contestsService.getContests({
        status: nextStatus,
        page: nextPage,
        pageSize: CONTESTS_PAGE_SIZE,
      });
      if (reqId !== requestIdRef.current) return;
      setData(response ?? EMPTY_RESPONSE);
    } catch {
      if (reqId !== requestIdRef.current) return;
      setError('Unable to load contests right now.');
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (initialResponse === undefined && !initialError) {
      void loadContests(initialStatus, initialPage);
    }
  }, [initialError, initialPage, initialResponse, initialStatus, loadContests]);

  const handleStatusChange = (_event: SyntheticEvent, nextStatus: ContestStatus) => {
    setStatus(nextStatus);
    setPage(1);
    syncUrlQuery(nextStatus, 1);
    void loadContests(nextStatus, 1);
  };

  const handlePageChange = (_event: React.ChangeEvent<unknown>, nextPage: number) => {
    setPage(nextPage);
    syncUrlQuery(status, nextPage);
    void loadContests(status, nextPage);
  };

  const contests = data.contests ?? [];
  const totalPages = Math.max(1, data.meta?.pageCount ?? 1);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <EmojiEventsOutlinedIcon color="primary" fontSize="large" aria-hidden="true" />
        <Box>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
            Contests
          </Typography>
          <Typography variant="body2" sx={{ color: 'var(--muted-foreground)' }}>
            Compete in timed rounds, register ahead of start time, and climb the leaderboard.
          </Typography>
        </Box>
      </Box>

      <Paper
        variant="outlined"
        sx={{
          bgcolor: 'var(--card)',
          borderColor: 'var(--border)',
          borderRadius: 2,
          px: 2,
        }}
      >
        <Tabs value={status} onChange={handleStatusChange} aria-label="Contest status tabs">
          <Tab value="active" label="Active" />
          <Tab value="upcoming" label="Upcoming" />
          <Tab value="past" label="Past" />
        </Tabs>
      </Paper>

      {loading ? (
        <Box
          data-testid="contests-loading"
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
            gap: 2.5,
          }}
        >
          {Array.from({ length: 4 }, (_, idx) => (
            <Skeleton key={idx} variant="rounded" height={210} />
          ))}
        </Box>
      ) : error ? (
        <Alert severity="error" title="Could not load contests">
          <Box component="span" sx={{ display: 'block', mb: 1.5 }}>
            {error}
          </Box>
          <Button variant="outlined" size="small" onClick={() => void loadContests(status, page)}>
            Retry
          </Button>
        </Alert>
      ) : contests.length === 0 ? (
        <Alert severity="info" title={`No ${status} contests`}>
          There are currently no contests in this category.
        </Alert>
      ) : (
        <>
          <Box
            data-testid="contests-list"
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
              gap: 2.5,
            }}
          >
            {contests.map((contest) => (
              <ContestCard
                key={contest.id}
                contest={contest}
                onElapsed={() => void loadContests(status, page)}
              />
            ))}
          </Box>

          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={handlePageChange}
                color="primary"
                aria-label="Contests pagination"
              />
            </Box>
          )}
        </>
      )}
    </Box>
  );
}

/**
 * Interactive Contests page island wrapped in ClientOnlyMuiProvider.
 */
export default function ContestPage(props: ContestPageProps) {
  return (
    <ClientOnlyMuiProvider>
      <ContestListContent {...props} />
    </ClientOnlyMuiProvider>
  );
}
