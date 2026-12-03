import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import MuiThemeProvider from '../../../style-library/provider/MuiThemeProvider';

import { ContestDetailContent } from './ContestDetailView';

import type {
  ContestDetail,
  LeaderboardResponse,
} from '../../../services/contests/contestsService.types';

const mockGetContestById = vi.fn();
const mockGetLeaderboard = vi.fn();
const mockJoinContest = vi.fn();
const mockLeaveContest = vi.fn();
const mockHydrateFromServer = vi.fn();

vi.mock('../../../services/contests/contestsService', () => ({
  contestsService: {
    getContestById: (...args: unknown[]) => mockGetContestById(...args),
    getLeaderboard: (...args: unknown[]) => mockGetLeaderboard(...args),
    joinContest: (...args: unknown[]) => mockJoinContest(...args),
    leaveContest: (...args: unknown[]) => mockLeaveContest(...args),
  },
}));

vi.mock('../../../services/auth/authService.active', () => ({
  default: {
    hydrateFromServer: (...args: unknown[]) => mockHydrateFromServer(...args),
  },
}));

const futureStart = () => new Date(Date.now() + 3_600_000).toISOString();
const futureEnd = () => new Date(Date.now() + 7_200_000).toISOString();

const upcomingContest: ContestDetail = {
  id: 11,
  title: 'Biweekly Contest 11',
  description: 'Get ready for four problems.',
  status: 'upcoming',
  startTime: futureStart(),
  endTime: futureEnd(),
  participantsCount: 40,
  isRegistered: false,
  problems: [],
};

const activeContest: ContestDetail = {
  id: 10,
  title: 'Weekly Contest 10',
  description: 'Timed round.',
  status: 'active',
  startTime: new Date(Date.now() - 1_800_000).toISOString(),
  endTime: futureStart(),
  participantsCount: 120,
  isRegistered: true,
  userRank: 7,
  problems: [
    { id: 101, title: 'Two Sum', difficulty: 'easy', score: 100 },
    { id: 102, title: 'Median Finder', difficulty: 'hard', score: 300 },
  ],
};

const sampleLeaderboard: LeaderboardResponse = {
  entries: [
    {
      rank: 1,
      userId: 'u1',
      username: 'alice',
      score: 400,
      finishTime: '2026-12-02T16:45:00.000Z',
    },
  ],
  meta: { totalCount: 30, pageCount: 2, currentPage: 1, perPage: 20 },
};

function renderWithTheme(ui: React.ReactElement) {
  return render(<MuiThemeProvider>{ui}</MuiThemeProvider>);
}

describe('ContestDetailView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockHydrateFromServer.mockResolvedValue(null);
  });

  it('registers and unregisters on an upcoming contest', async () => {
    mockJoinContest.mockResolvedValueOnce(undefined);
    mockLeaveContest.mockResolvedValueOnce(undefined);

    renderWithTheme(
      <ContestDetailContent initialContest={upcomingContest} initialLeaderboard={null} />
    );

    expect(
      screen.getByText('Problems remain hidden until the contest starts.')
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Register' }));

    await waitFor(() => {
      expect(mockJoinContest).toHaveBeenCalledWith(11);
      expect(screen.getByText('You are registered for this contest.')).toBeInTheDocument();
      expect(screen.getByText('41 participants')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Unregister' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Unregister' }));

    await waitFor(() => {
      expect(mockLeaveContest).toHaveBeenCalledWith(11);
      expect(screen.getByText('Registration cancelled.')).toBeInTheDocument();
      expect(screen.getByText('40 participants')).toBeInTheDocument();
    });
  });

  it('hides registration actions when contest is active or past', () => {
    const { unmount } = renderWithTheme(
      <ContestDetailContent initialContest={activeContest} initialLeaderboard={sampleLeaderboard} />
    );

    expect(screen.queryByRole('button', { name: 'Register' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Unregister' })).not.toBeInTheDocument();
    unmount();

    renderWithTheme(
      <ContestDetailContent
        initialContest={{ ...activeContest, status: 'past' }}
        initialLeaderboard={sampleLeaderboard}
      />
    );
    expect(screen.queryByRole('button', { name: 'Register' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Unregister' })).not.toBeInTheDocument();
  });

  it('links contest problems to contest problem page and paginates leaderboard with user rank', async () => {
    mockGetLeaderboard.mockResolvedValueOnce({
      entries: [{ rank: 21, userId: 'u21', username: 'bob', score: 150 }],
      meta: { totalCount: 30, pageCount: 2, currentPage: 2, perPage: 20 },
    });

    renderWithTheme(
      <ContestDetailContent initialContest={activeContest} initialLeaderboard={sampleLeaderboard} />
    );

    expect(screen.getAllByText('Your rank: #7').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('link', { name: /101\. Two Sum/i })).toHaveAttribute(
      'href',
      '/contest/10/problems/101'
    );
    expect(screen.getByText('alice')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Go to page 2' }));

    await waitFor(() => {
      expect(mockGetLeaderboard).toHaveBeenCalledWith(10, 2);
      expect(screen.getByText('bob')).toBeInTheDocument();
    });
  });

  it('prompts sign in when register returns 401', async () => {
    mockJoinContest.mockRejectedValueOnce({
      status: 401,
      code: 'UNAUTHORIZED',
      message: 'Authentication required',
    });

    renderWithTheme(<ContestDetailContent initialContest={upcomingContest} />);

    fireEvent.click(screen.getByRole('button', { name: 'Register' }));

    await waitFor(() => {
      expect(screen.getByText('Sign in required')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
        'href',
        '/login?redirect=/contest/11'
      );
    });
  });

  it('refetches contest when upcoming countdown reaches zero', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const soonContest: ContestDetail = {
        ...upcomingContest,
        id: 22,
        startTime: new Date(Date.now() + 1500).toISOString(),
        endTime: futureEnd(),
      };
      const unlockedContest: ContestDetail = {
        ...soonContest,
        status: 'active',
        problems: [{ id: 101, title: 'Two Sum', difficulty: 'easy', score: 100 }],
      };

      mockGetContestById.mockResolvedValueOnce(unlockedContest);

      renderWithTheme(<ContestDetailContent initialContest={soonContest} />);

      expect(screen.getByRole('button', { name: 'Register' })).toBeInTheDocument();

      await vi.advanceTimersByTimeAsync(2000);

      await waitFor(() => {
        expect(mockGetContestById).toHaveBeenCalledWith(22);
        expect(screen.queryByRole('button', { name: 'Register' })).not.toBeInTheDocument();
        expect(screen.getByText(/101\. Two Sum/)).toBeInTheDocument();
      });
    } finally {
      vi.useRealTimers();
    }
  });
});
