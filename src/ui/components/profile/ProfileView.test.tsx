import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import MuiThemeProvider from '../../../style-library/provider/MuiThemeProvider';

import { ProfileContent } from './ProfileView';

import type { UserProfile, UserStats } from '../../../services/user/userService.types';

const mockGetProfile = vi.fn();
const mockGetStats = vi.fn();
const mockHydrateFromServer = vi.fn();

vi.mock('../../../services/user/userService', () => ({
  userService: {
    getProfile: (...args: unknown[]) => mockGetProfile(...args),
    getStats: (...args: unknown[]) => mockGetStats(...args),
  },
}));

vi.mock('../../../services/auth/authService.active', () => ({
  default: {
    hydrateFromServer: (...args: unknown[]) => mockHydrateFromServer(...args),
  },
}));

const sampleProfile: UserProfile = {
  id: 'user-1',
  username: 'alice_dev',
  email: 'alice@example.com',
  displayName: 'Alice Lovelace',
  bio: 'Algorithms enthusiast',
  avatarUrl: 'https://example.com/avatar.png',
  joinedAt: '2025-01-15T10:00:00.000Z',
  role: 'user',
  badges: [
    {
      id: 'badge-1',
      name: '100 Days Streak',
      iconUrl: '',
      earnedAt: '2025-05-01T00:00:00.000Z',
    },
  ],
  stats: {
    totalSolved: 42,
    acceptanceRate: 68.5,
  },
};

const sampleStats: UserStats = {
  totalSolved: 42,
  easySolved: 25,
  mediumSolved: 14,
  hardSolved: 3,
  acceptanceRate: 68.5,
  currentStreak: 7,
  maxStreak: 21,
  submissionHeatmap: [
    { date: '2026-11-30', count: 2 },
    { date: '2026-12-01', count: 4 },
  ],
  recentSubmissions: [
    {
      id: 'sub-1',
      problemId: 'two-sum',
      problemTitle: 'Two Sum',
      status: 'Accepted',
      submittedAt: '2026-12-01T14:30:00.000Z',
    },
  ],
};

function renderWithTheme(ui: React.ReactElement) {
  return render(<MuiThemeProvider>{ui}</MuiThemeProvider>);
}

describe('ProfileView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockHydrateFromServer.mockResolvedValue(null);
  });

  it('renders own profile with bio, badges, difficulty breakdown, heatmap, and submissions', () => {
    renderWithTheme(
      <ProfileContent mode="own" initialProfile={sampleProfile} initialStats={sampleStats} />
    );

    expect(screen.getByRole('heading', { name: 'Alice Lovelace' })).toBeInTheDocument();
    expect(screen.getByText(/Algorithms enthusiast/)).toBeInTheDocument();
    expect(screen.getByText('100 Days Streak')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('68.5%')).toBeInTheDocument();
    expect(screen.getByText('7d')).toBeInTheDocument();
    expect(screen.getByText('21d')).toBeInTheDocument();
    expect(screen.getByText('Easy: 25')).toBeInTheDocument();
    expect(screen.getByText('Medium: 14')).toBeInTheDocument();
    expect(screen.getByText('Hard: 3')).toBeInTheDocument();
    expect(screen.getByText('Two Sum')).toBeInTheDocument();
    expect(screen.getByText(/Submission Activity/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Edit profile & settings/i })).toHaveAttribute(
      'href',
      '/settings'
    );
  });

  it('shows empty states for bio, badges, chart, heatmap, and submissions when empty', () => {
    const emptyProfile: UserProfile = {
      ...sampleProfile,
      bio: '',
      badges: [],
      stats: { totalSolved: 0, acceptanceRate: 0 },
    };
    const emptyStats: UserStats = {
      totalSolved: 0,
      easySolved: 0,
      mediumSolved: 0,
      hardSolved: 0,
      acceptanceRate: 0,
      currentStreak: 0,
      maxStreak: 0,
      submissionHeatmap: [],
      recentSubmissions: [],
    };

    renderWithTheme(
      <ProfileContent mode="own" initialProfile={emptyProfile} initialStats={emptyStats} />
    );

    expect(screen.getByText('No bio added yet.')).toBeInTheDocument();
    expect(screen.getByText('No badges earned yet.')).toBeInTheDocument();
    expect(screen.getByText(/No problems solved yet/)).toBeInTheDocument();
    expect(screen.getByText('No recent submissions yet.')).toBeInTheDocument();
    expect(screen.getByText('No heatmap data available.')).toBeInTheDocument();
  });

  it('shows stats error blocks and retries fetching stats when Retry is clicked', async () => {
    mockGetStats.mockResolvedValueOnce(sampleStats);

    renderWithTheme(
      <ProfileContent
        mode="own"
        initialProfile={sampleProfile}
        initialStats={null}
        initialStatsError
      />
    );

    expect(screen.getByText('Could not load difficulty breakdown')).toBeInTheDocument();
    expect(screen.getByText('Could not load recent submissions')).toBeInTheDocument();

    const retryButtons = screen.getAllByRole('button', { name: 'Retry' });
    fireEvent.click(retryButtons[0]);

    await waitFor(() => {
      expect(mockGetStats).toHaveBeenCalledTimes(1);
      expect(screen.getByText('Two Sum')).toBeInTheDocument();
    });
  });

  it('shows public profile info without private stats for other users', () => {
    renderWithTheme(
      <ProfileContent
        mode="public"
        initialProfile={sampleProfile}
        isOwnProfile={false}
        targetUserId="user-1"
      />
    );

    expect(screen.getByRole('heading', { name: 'Alice Lovelace' })).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('Public profile view')).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /Edit profile & settings/i })
    ).not.toBeInTheDocument();
    expect(screen.queryByText('Solved by Difficulty')).not.toBeInTheDocument();
  });

  it('hydrates own profile on client when SSR lacked auth cookies', async () => {
    mockHydrateFromServer.mockResolvedValueOnce({
      user: {
        id: 'user-1',
        username: 'alice_dev',
        email: 'alice@example.com',
        role: 'user',
      },
      tokens: { accessToken: 'tok', expiresIn: 900 },
    });
    mockGetProfile.mockResolvedValueOnce(sampleProfile);
    mockGetStats.mockResolvedValueOnce(sampleStats);

    renderWithTheme(<ProfileContent mode="own" initialProfile={null} />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Alice Lovelace' })).toBeInTheDocument();
      expect(screen.getByText('Two Sum')).toBeInTheDocument();
    });
  });

  it('shows sign-in prompt when own profile is unauthenticated after client hydration', async () => {
    mockHydrateFromServer.mockResolvedValueOnce(null);

    renderWithTheme(<ProfileContent mode="own" initialProfile={null} />);

    await waitFor(() => {
      expect(screen.getByText('Sign in required')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
        'href',
        '/login?redirect=/profile'
      );
    });
  });
});
