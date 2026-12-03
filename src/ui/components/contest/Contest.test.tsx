import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import MuiThemeProvider from '../../../style-library/provider/MuiThemeProvider';
import { ContestListContent } from '../Contest';

import type { ContestListResponse } from '../../../services/contests/contestsService.types';

const mockGetContests = vi.fn();

vi.mock('../../../services/contests/contestsService', () => ({
  contestsService: {
    getContests: (...args: unknown[]) => mockGetContests(...args),
  },
}));

const futureStart = () => new Date(Date.now() + 3_600_000).toISOString();
const futureEnd = () => new Date(Date.now() + 7_200_000).toISOString();

const activeResponse: ContestListResponse = {
  contests: [
    {
      id: 10,
      title: 'Weekly Contest 10',
      description: 'Live algorithmic challenge.',
      status: 'active',
      startTime: new Date(Date.now() - 1_800_000).toISOString(),
      endTime: futureStart(),
      participantsCount: 84,
    },
  ],
  meta: {
    totalCount: 15,
    pageCount: 2,
    currentPage: 1,
    perPage: 10,
  },
};

const upcomingResponse: ContestListResponse = {
  contests: [
    {
      id: 11,
      title: 'Biweekly Contest 11',
      description: 'Starts soon.',
      status: 'upcoming',
      startTime: futureStart(),
      endTime: futureEnd(),
      participantsCount: 40,
    },
  ],
  meta: {
    totalCount: 1,
    pageCount: 1,
    currentPage: 1,
    perPage: 10,
  },
};

function renderWithTheme(ui: React.ReactElement) {
  return render(<MuiThemeProvider>{ui}</MuiThemeProvider>);
}

describe('ContestPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState(null, '', '/contest');
  });

  it('renders status tabs, contest cards, and detail links', () => {
    renderWithTheme(<ContestListContent initialResponse={activeResponse} initialStatus="active" />);

    expect(screen.getByRole('heading', { name: 'Contests' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Active' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Weekly Contest 10')).toBeInTheDocument();
    expect(screen.getByText('84 participants')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /View contest/i })).toHaveAttribute(
      'href',
      '/contest/10'
    );
  });

  it('switches tabs and paginates contests', async () => {
    mockGetContests.mockResolvedValueOnce({
      ...activeResponse,
      meta: { totalCount: 15, pageCount: 2, currentPage: 2, perPage: 10 },
    });
    mockGetContests.mockResolvedValueOnce(upcomingResponse);

    renderWithTheme(<ContestListContent initialResponse={activeResponse} initialStatus="active" />);

    fireEvent.click(screen.getByRole('button', { name: 'Go to page 2' }));

    await waitFor(() => {
      expect(mockGetContests).toHaveBeenCalledWith({ status: 'active', page: 2, pageSize: 10 });
      expect(window.location.search).toBe('?status=active&page=2');
    });

    fireEvent.click(screen.getByRole('tab', { name: 'Upcoming' }));

    await waitFor(() => {
      expect(mockGetContests).toHaveBeenCalledWith({ status: 'upcoming', page: 1, pageSize: 10 });
      expect(screen.getByText('Biweekly Contest 11')).toBeInTheDocument();
      expect(window.location.search).toBe('?status=upcoming');
    });
  });

  it('shows empty state when no contests match the tab', () => {
    renderWithTheme(
      <ContestListContent
        initialResponse={{
          contests: [],
          meta: { totalCount: 0, pageCount: 0, currentPage: 1, perPage: 10 },
        }}
        initialStatus="past"
      />
    );

    expect(screen.getByText('No past contests')).toBeInTheDocument();
  });

  it('shows error state and retries fetching on mount failure', async () => {
    mockGetContests.mockRejectedValueOnce(new Error('Network down'));
    mockGetContests.mockResolvedValueOnce(activeResponse);

    renderWithTheme(<ContestListContent />);

    await waitFor(() => {
      expect(screen.getByText('Could not load contests')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

    await waitFor(() => {
      expect(screen.getByText('Weekly Contest 10')).toBeInTheDocument();
    });
  });

  it('ignores stale responses when switching tabs quickly', async () => {
    let resolveUpcoming!: (value: ContestListResponse) => void;
    let resolvePast!: (value: ContestListResponse) => void;

    const pastResponse: ContestListResponse = {
      contests: [
        {
          id: 9,
          title: 'Past Contest 9',
          status: 'past',
          startTime: '2026-11-01T16:00:00.000Z',
          endTime: '2026-11-01T18:00:00.000Z',
        },
      ],
      meta: { totalCount: 1, pageCount: 1, currentPage: 1, perPage: 10 },
    };

    mockGetContests
      .mockImplementationOnce(
        () =>
          new Promise<ContestListResponse>((resolve) => {
            resolveUpcoming = resolve;
          })
      )
      .mockImplementationOnce(
        () =>
          new Promise<ContestListResponse>((resolve) => {
            resolvePast = resolve;
          })
      );

    renderWithTheme(<ContestListContent initialResponse={activeResponse} initialStatus="active" />);

    fireEvent.click(screen.getByRole('tab', { name: 'Upcoming' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Past' }));

    resolvePast(pastResponse);

    await waitFor(() => {
      expect(screen.getByText('Past Contest 9')).toBeInTheDocument();
    });

    resolveUpcoming(upcomingResponse);

    await waitFor(() => {
      expect(screen.getByText('Past Contest 9')).toBeInTheDocument();
      expect(screen.queryByText('Biweekly Contest 11')).not.toBeInTheDocument();
    });
  });

  it('renders SSR fallback error alert and retries loading on click', async () => {
    mockGetContests.mockResolvedValueOnce(activeResponse);

    renderWithTheme(
      <ContestListContent
        initialStatus="active"
        initialPage={1}
        initialError="The backend could not be reached right now."
      />
    );

    expect(screen.getByText('Could not load contests')).toBeInTheDocument();
    expect(screen.getByText('The backend could not be reached right now.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

    await waitFor(() => {
      expect(screen.getByText('Weekly Contest 10')).toBeInTheDocument();
    });
  });
});
