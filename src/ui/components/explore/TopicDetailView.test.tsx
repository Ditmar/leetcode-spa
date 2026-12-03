import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ExecutionStatus } from '../../../services/submissions/submissionsService.constants';
import MuiThemeProvider from '../../../style-library/provider/MuiThemeProvider';

import { TopicDetailContent } from './TopicDetailView';

import type { TopicDetail } from '../../../services/explore/exploreService.types';

const mockUpdateProgress = vi.fn();
const mockGetTopicById = vi.fn();
const mockGetHistory = vi.fn();
const mockHydrateFromServer = vi.fn();

vi.mock('../../../services/explore/exploreService', () => ({
  exploreService: {
    updateProgress: (...args: unknown[]) => mockUpdateProgress(...args),
    getTopicById: (...args: unknown[]) => mockGetTopicById(...args),
  },
}));

vi.mock('../../../services/submissions/submissionsService', () => ({
  submissionsService: {
    getHistory: (...args: unknown[]) => mockGetHistory(...args),
  },
}));

vi.mock('../../../services/auth/authService.active', () => ({
  default: {
    hydrateFromServer: (...args: unknown[]) => mockHydrateFromServer(...args),
  },
}));

const sampleTopic: TopicDetail = {
  id: 1,
  title: 'Arrays & Hashing',
  description: 'Core array patterns.',
  category: 'Data Structures',
  difficulty: 'Beginner',
  icon: 'array',
  totalProblems: 2,
  progress: 50,
  problems: [
    { id: 101, title: 'Two Sum', difficulty: 'Beginner', completed: true },
    { id: 102, title: 'Valid Anagram', difficulty: 'Beginner', completed: false },
  ],
};

function renderWithTheme(ui: React.ReactElement) {
  return render(<MuiThemeProvider>{ui}</MuiThemeProvider>);
}

describe('TopicDetailView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockHydrateFromServer.mockResolvedValue(null);
    mockGetTopicById.mockResolvedValue(sampleTopic);
    mockGetHistory.mockResolvedValue({ items: [], page: 1, limit: 100, total: 0, totalPages: 0 });
  });

  it('renders topic metadata, progress bar, problem list, and back link', () => {
    renderWithTheme(<TopicDetailContent initialTopic={sampleTopic} />);

    expect(screen.getByRole('link', { name: /Back to Explore/i })).toHaveAttribute(
      'href',
      '/explore'
    );
    expect(screen.getByRole('heading', { name: 'Arrays & Hashing' })).toBeInTheDocument();
    expect(screen.getByText('1 of 2 completed')).toBeInTheDocument();
    expect(screen.getByText('50%')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /101\. Two Sum/i })).toHaveAttribute(
      'href',
      '/problems/101'
    );
    expect(screen.getByRole('link', { name: /102\. Valid Anagram/i })).toHaveAttribute(
      'href',
      '/problems/102'
    );
  });

  it('toggles completion manually and updates progress', async () => {
    mockUpdateProgress.mockResolvedValueOnce({
      topicId: 1,
      progress: 100,
      totalProblems: 2,
    });

    renderWithTheme(<TopicDetailContent initialTopic={sampleTopic} />);

    fireEvent.click(screen.getByRole('button', { name: 'Mark Valid Anagram as completed' }));

    await waitFor(() => {
      expect(mockUpdateProgress).toHaveBeenCalledWith(1, 102, true);
      expect(screen.getByText('2 of 2 completed')).toBeInTheDocument();
      expect(screen.getByText('100%')).toBeInTheDocument();
    });
  });

  it('automatically syncs solved problems from accepted submissions', async () => {
    mockHydrateFromServer.mockResolvedValueOnce({
      user: { id: 'user-1', username: 'alice', email: 'alice@example.com', role: 'user' },
      tokens: { accessToken: 'tok', expiresIn: 900 },
    });
    mockGetHistory.mockResolvedValueOnce({
      items: [
        {
          id: 'sub-1',
          problemId: 102,
          language: 'javascript',
          code: 'return true;',
          status: ExecutionStatus.ACCEPTED,
          testResults: [],
          submittedAt: '2026-12-02T12:00:00Z',
          totalTests: 3,
          passedTests: 3,
        },
      ],
      page: 1,
      limit: 100,
      total: 1,
      totalPages: 1,
    });
    mockUpdateProgress.mockResolvedValueOnce({
      topicId: 1,
      progress: 100,
      totalProblems: 2,
    });

    renderWithTheme(<TopicDetailContent initialTopic={sampleTopic} />);

    await waitFor(() => {
      expect(mockGetHistory).toHaveBeenCalledWith({
        status: ExecutionStatus.ACCEPTED,
        limit: 100,
      });
      expect(mockUpdateProgress).toHaveBeenCalledWith(1, 102, true);
      expect(screen.getByText('2 of 2 completed')).toBeInTheDocument();
      expect(screen.getByText('100%')).toBeInTheDocument();
    });
  });

  it('prompts sign in when toggling completion while unauthenticated (401)', async () => {
    mockUpdateProgress.mockRejectedValueOnce({
      status: 401,
      code: 'UNAUTHORIZED',
      message: 'Authentication required',
    });

    renderWithTheme(<TopicDetailContent initialTopic={sampleTopic} />);

    fireEvent.click(screen.getByRole('button', { name: 'Mark Valid Anagram as completed' }));

    await waitFor(() => {
      expect(screen.getByText('Sign in required')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
        'href',
        '/login?redirect=/explore/1'
      );
    });
  });

  it('renders empty state when topic has no problems', () => {
    renderWithTheme(
      <TopicDetailContent
        initialTopic={{ ...sampleTopic, totalProblems: 0, progress: 0, problems: [] }}
      />
    );

    expect(screen.getByText('No problems yet')).toBeInTheDocument();
  });

  it('refetches fresh topic on window focus instead of reverting to stale initialTopic', async () => {
    const completedTopic: TopicDetail = {
      ...sampleTopic,
      progress: 100,
      problems: [
        { id: 101, title: 'Two Sum', difficulty: 'Beginner', completed: true },
        { id: 102, title: 'Valid Anagram', difficulty: 'Beginner', completed: true },
      ],
    };

    mockUpdateProgress.mockResolvedValueOnce({
      topicId: 1,
      progress: 100,
      totalProblems: 2,
    });
    mockHydrateFromServer.mockResolvedValueOnce(null).mockResolvedValueOnce({
      user: { id: 'user-1', username: 'alice', email: 'alice@example.com', role: 'user' },
      tokens: { accessToken: 'tok', expiresIn: 900 },
    });
    mockGetTopicById.mockResolvedValueOnce(completedTopic);

    renderWithTheme(<TopicDetailContent initialTopic={sampleTopic} />);

    fireEvent.click(screen.getByRole('button', { name: 'Mark Valid Anagram as completed' }));

    await waitFor(() => {
      expect(screen.getByText('2 of 2 completed')).toBeInTheDocument();
      expect(screen.getByText('100%')).toBeInTheDocument();
    });

    fireEvent.focus(window);

    await waitFor(() => {
      expect(mockGetTopicById).toHaveBeenCalledWith(1);
      expect(screen.getByText('2 of 2 completed')).toBeInTheDocument();
      expect(screen.getByText('100%')).toBeInTheDocument();
    });
  });

  it('remembers manual pending choice across focus sync for accepted problems', async () => {
    const initiallyCompleted: TopicDetail = {
      ...sampleTopic,
      progress: 100,
      problems: [
        { id: 101, title: 'Two Sum', difficulty: 'Beginner', completed: true },
        { id: 102, title: 'Valid Anagram', difficulty: 'Beginner', completed: true },
      ],
    };
    const afterManualPending: TopicDetail = {
      ...sampleTopic,
      progress: 50,
      problems: [
        { id: 101, title: 'Two Sum', difficulty: 'Beginner', completed: false },
        { id: 102, title: 'Valid Anagram', difficulty: 'Beginner', completed: true },
      ],
    };

    mockUpdateProgress.mockResolvedValueOnce({
      topicId: 1,
      progress: 50,
      totalProblems: 2,
    });
    mockHydrateFromServer.mockResolvedValue({
      user: { id: 'user-1', username: 'alice', email: 'alice@example.com', role: 'user' },
      tokens: { accessToken: 'tok', expiresIn: 900 },
    });
    mockGetTopicById
      .mockResolvedValueOnce(initiallyCompleted)
      .mockResolvedValueOnce(afterManualPending);
    mockGetHistory.mockResolvedValue({
      items: [
        {
          id: 'sub-101',
          problemId: 101,
          language: 'javascript',
          code: 'return [0,1];',
          status: ExecutionStatus.ACCEPTED,
          testResults: [],
          submittedAt: '2026-12-02T12:00:00Z',
          totalTests: 3,
          passedTests: 3,
        },
      ],
      page: 1,
      limit: 100,
      total: 1,
      totalPages: 1,
    });

    renderWithTheme(<TopicDetailContent initialTopic={initiallyCompleted} />);

    await waitFor(() => {
      expect(mockGetTopicById).toHaveBeenCalledTimes(1);
    });

    fireEvent.click(screen.getByRole('button', { name: 'Mark Two Sum as pending' }));

    await waitFor(() => {
      expect(screen.getByText('1 of 2 completed')).toBeInTheDocument();
    });

    fireEvent.focus(window);

    await waitFor(() => {
      expect(mockGetTopicById).toHaveBeenCalledTimes(2);
    });

    expect(mockUpdateProgress).toHaveBeenCalledTimes(1);
    expect(screen.getByText('1 of 2 completed')).toBeInTheDocument();
  });
});
