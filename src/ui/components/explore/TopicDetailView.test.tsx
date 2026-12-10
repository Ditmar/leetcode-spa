import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ExecutionStatus } from '../../../services/submissions/submissionsService.constants';
import MuiThemeProvider from '../../../style-library/provider/MuiThemeProvider';

import { TopicDetailContent } from './TopicDetailView';

import type { TopicDetail } from '../../../services/explore/exploreService.types';

const TOPIC_UUID = '550e8400-e29b-41d4-a716-446655440000';
const PROB_UUID_1 = '660e8400-e29b-41d4-a716-446655440101';
const PROB_UUID_2 = '660e8400-e29b-41d4-a716-446655440102';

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
  id: TOPIC_UUID,
  title: 'Arrays & Hashing',
  description: 'Core array patterns.',
  category: 'Data Structures',
  difficulty: 'beginner',
  icon: 'array',
  totalProblems: 2,
  progress: 50,
  problems: [
    { id: PROB_UUID_1, slug: 'two-sum', title: 'Two Sum', difficulty: 'easy', completed: true },
    {
      id: PROB_UUID_2,
      slug: 'valid-anagram',
      title: 'Valid Anagram',
      difficulty: 'medium',
      completed: false,
    },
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
    mockGetHistory.mockResolvedValue({
      data: [],
      meta: { page: 1, pageSize: 100, total: 0, totalPages: 0 },
    });
  });

  it('renders topic metadata, display difficulty labels, progress bar, problem links, and back link', () => {
    renderWithTheme(<TopicDetailContent initialTopic={sampleTopic} />);

    expect(screen.getByRole('link', { name: /Back to Explore/i })).toHaveAttribute(
      'href',
      '/explore'
    );
    expect(screen.getByRole('heading', { name: 'Arrays & Hashing' })).toBeInTheDocument();
    expect(screen.getByText('Beginner')).toBeInTheDocument();
    expect(screen.getByText('Easy')).toBeInTheDocument();
    expect(screen.getByText('Medium')).toBeInTheDocument();
    expect(screen.getByText('1 of 2 completed')).toBeInTheDocument();
    expect(screen.getByText('50%')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Two Sum' })).toHaveAttribute(
      'href',
      '/problems/two-sum'
    );
    expect(screen.getByRole('link', { name: 'Valid Anagram' })).toHaveAttribute(
      'href',
      '/problems/valid-anagram'
    );
  });

  it('toggles completion manually and updates progress', async () => {
    mockUpdateProgress.mockResolvedValueOnce({
      topicId: TOPIC_UUID,
      progress: 100,
      totalProblems: 2,
    });

    renderWithTheme(<TopicDetailContent initialTopic={sampleTopic} />);

    fireEvent.click(screen.getByRole('button', { name: 'Mark Valid Anagram as completed' }));

    await waitFor(() => {
      expect(mockUpdateProgress).toHaveBeenCalledWith(TOPIC_UUID, PROB_UUID_2, true);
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
      data: [
        {
          id: 'sub-1',
          problemId: PROB_UUID_2,
          language: 'javascript',
          code: 'return true;',
          status: ExecutionStatus.ACCEPTED,
          testResults: [],
          submittedAt: '2026-12-02T12:00:00Z',
          totalTests: 3,
          passedTests: 3,
        },
      ],
      meta: { page: 1, pageSize: 100, total: 1, totalPages: 1 },
    });
    mockUpdateProgress.mockResolvedValueOnce({
      topicId: TOPIC_UUID,
      progress: 100,
      totalProblems: 2,
    });

    renderWithTheme(<TopicDetailContent initialTopic={sampleTopic} />);

    await waitFor(() => {
      expect(mockGetHistory).toHaveBeenCalledWith({
        status: ExecutionStatus.ACCEPTED,
        pageSize: 100,
      });
      expect(mockUpdateProgress).toHaveBeenCalledWith(TOPIC_UUID, PROB_UUID_2, true);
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
        `/login?redirect=/explore/${TOPIC_UUID}`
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
        { id: PROB_UUID_1, slug: 'two-sum', title: 'Two Sum', difficulty: 'easy', completed: true },
        {
          id: PROB_UUID_2,
          slug: 'valid-anagram',
          title: 'Valid Anagram',
          difficulty: 'medium',
          completed: true,
        },
      ],
    };

    mockUpdateProgress.mockResolvedValueOnce({
      topicId: TOPIC_UUID,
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
      expect(mockGetTopicById).toHaveBeenCalledWith(TOPIC_UUID);
      expect(screen.getByText('2 of 2 completed')).toBeInTheDocument();
      expect(screen.getByText('100%')).toBeInTheDocument();
    });
  });

  it('remembers manual pending choice across focus sync for accepted problems', async () => {
    const initiallyCompleted: TopicDetail = {
      ...sampleTopic,
      progress: 100,
      problems: [
        { id: PROB_UUID_1, slug: 'two-sum', title: 'Two Sum', difficulty: 'easy', completed: true },
        {
          id: PROB_UUID_2,
          slug: 'valid-anagram',
          title: 'Valid Anagram',
          difficulty: 'medium',
          completed: true,
        },
      ],
    };
    const afterManualPending: TopicDetail = {
      ...sampleTopic,
      progress: 50,
      problems: [
        {
          id: PROB_UUID_1,
          slug: 'two-sum',
          title: 'Two Sum',
          difficulty: 'easy',
          completed: false,
        },
        {
          id: PROB_UUID_2,
          slug: 'valid-anagram',
          title: 'Valid Anagram',
          difficulty: 'medium',
          completed: true,
        },
      ],
    };

    mockUpdateProgress.mockResolvedValueOnce({
      topicId: TOPIC_UUID,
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
      data: [
        {
          id: 'sub-101',
          problemId: PROB_UUID_1,
          language: 'javascript',
          code: 'return [0,1];',
          status: ExecutionStatus.ACCEPTED,
          testResults: [],
          submittedAt: '2026-12-02T12:00:00Z',
          totalTests: 3,
          passedTests: 3,
        },
      ],
      meta: { page: 1, pageSize: 100, total: 1, totalPages: 1 },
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
