import { act, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  AUTH_SIGN_IN_EVENT,
  AUTH_SIGN_OUT_EVENT,
} from '../../../services/auth/authService.constants';

import HomeView from './HomeView';

import type { HomeData } from './home.types';
import type { AuthUser } from '../../../services/auth/authService.types';

const mockHydrateFromServer = vi.fn();
const mockLoadHomeData = vi.fn();

vi.mock('../../../services/auth/authService.active', () => ({
  default: {
    hydrateFromServer: (...args: unknown[]) => mockHydrateFromServer(...args),
  },
}));

vi.mock('./homeLoader', () => ({
  loadHomeData: (...args: unknown[]) => mockLoadHomeData(...args),
}));

const signedInUser: AuthUser = {
  id: 'user-42',
  username: 'michael',
  email: 'michael@example.com',
  role: 'user',
};

const loggedOutData: HomeData = {
  publicStats: {
    totalProblems: 180,
    unavailable: false,
    errorMessage: null,
  },
  personalStats: null,
  lastProblem: null,
};

const signedInData: HomeData = {
  publicStats: {
    totalProblems: 200,
    unavailable: false,
    errorMessage: null,
  },
  personalStats: {
    solved: 50,
    attempted: 75,
    unavailable: false,
    errorMessage: null,
  },
  lastProblem: {
    id: '15',
    title: '3Sum',
    status: 'Attempted',
    href: '/problems/15',
  },
};

describe('HomeView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockHydrateFromServer.mockResolvedValue(null);
  });

  it('renders Sign up CTA, public catalog numbers, and MUI SVG icons when logged out', () => {
    const { container } = render(<HomeView initialData={loggedOutData} user={null} />);

    expect(
      screen.getByRole('heading', { name: /build skill one problem at a time/i })
    ).toBeInTheDocument();
    const signUpLinks = screen.getAllByRole('link', { name: /sign up/i });
    expect(signUpLinks.length).toBeGreaterThanOrEqual(1);
    expect(signUpLinks[0]).toHaveAttribute('href', '/signup');

    expect(screen.getByText('Problem catalog')).toBeInTheDocument();
    expect(screen.getAllByText('180').length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText(/continue where you stopped/i)).not.toBeInTheDocument();
    expect(
      screen.queryByText(/problems solved by the platform community/i)
    ).not.toBeInTheDocument();

    // Quick links use MUI SVG icons instead of placeholder text tokens.
    expect(container.querySelectorAll('.home-quick-card__icon svg')).toHaveLength(3);
    expect(screen.queryByText('[]')).not.toBeInTheDocument();
    expect(screen.queryByText('<>')).not.toBeInTheDocument();
    expect(screen.queryByText('{}')).not.toBeInTheDocument();
  });

  it('renders Continue where you stopped and personal progress when logged in', () => {
    render(<HomeView initialData={signedInData} user={signedInUser} />);

    expect(screen.getByText(/welcome back, michael/i)).toBeInTheDocument();
    expect(screen.getByText(/continue where you stopped/i)).toBeInTheDocument();
    expect(screen.getByText('3Sum')).toBeInTheDocument();

    const resumeLink = screen.getByRole('link', { name: /resume problem/i });
    expect(resumeLink).toHaveAttribute('href', '/problems/15');

    expect(screen.getByText('Your progress')).toBeInTheDocument();
    expect(screen.getByText('25% completed')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: /solved problems progress/i })).toHaveAttribute(
      'aria-valuenow',
      '25'
    );
    expect(screen.getByText('Your solved problems')).toBeInTheDocument();
    expect(screen.getByText('Your attempted problems')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^sign up$/i })).not.toBeInTheDocument();
  });

  it('renders a helpful fallback link when signed in with no recent problem', () => {
    render(<HomeView initialData={{ ...signedInData, lastProblem: null }} user={signedInUser} />);

    expect(screen.getByText(/ready for your next problem/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /browse problems/i })).toHaveAttribute(
      'href',
      '/problems'
    );
  });

  it('shows a clear status notice instead of only dashes when statistics fail to load', () => {
    const failedData: HomeData = {
      publicStats: {
        totalProblems: null,
        unavailable: true,
        errorMessage: 'Platform statistics are temporarily unavailable.',
      },
      personalStats: null,
      lastProblem: null,
    };

    render(<HomeView initialData={failedData} user={null} />);

    const notice = screen.getByRole('status');
    expect(notice).toHaveTextContent(/platform statistics are temporarily unavailable/i);
    expect(screen.getAllByText('--').length).toBeGreaterThanOrEqual(1);
  });

  it('updates reactively when auth sign-in and sign-out events occur', async () => {
    mockLoadHomeData.mockResolvedValue(signedInData);

    render(<HomeView initialData={loggedOutData} user={null} />);

    expect(screen.queryByText(/welcome back, michael/i)).not.toBeInTheDocument();

    await act(async () => {
      window.dispatchEvent(new CustomEvent(AUTH_SIGN_IN_EVENT, { detail: signedInUser }));
    });

    await waitFor(() => {
      expect(screen.getByText(/welcome back, michael/i)).toBeInTheDocument();
      expect(screen.getByText('3Sum')).toBeInTheDocument();
    });

    await act(async () => {
      window.dispatchEvent(new CustomEvent(AUTH_SIGN_OUT_EVENT));
    });

    expect(screen.queryByText(/welcome back, michael/i)).not.toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /sign up/i }).length).toBeGreaterThanOrEqual(1);
  });
});
