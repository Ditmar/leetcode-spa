import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ExecutionStatus } from '../../../services/submissions/submissionsService.constants';
import MuiThemeProvider from '../../../style-library/provider/MuiThemeProvider';

import { readEditorDraft } from './submissionsUtils';
import { SubmissionsContent } from './SubmissionsView';

import type { SubmissionListResponse } from '../../../services/submissions/submissionsService.types';

const mockGetHistory = vi.fn();
const mockHydrateFromServer = vi.fn();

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

const sampleResponse: SubmissionListResponse = {
  items: [
    {
      id: 'sub-1',
      problemId: 101,
      language: 'python',
      code: 'print(42)',
      status: ExecutionStatus.ACCEPTED,
      runtime: 35,
      memory: 1024,
      testResults: [],
      submittedAt: '2026-12-03T12:00:00.000Z',
      totalTests: 5,
      passedTests: 5,
    },
  ],
  page: 1,
  limit: 15,
  total: 25,
  totalPages: 2,
};

function renderWithTheme(ui: React.ReactElement) {
  return render(<MuiThemeProvider>{ui}</MuiThemeProvider>);
}

describe('SubmissionsView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.sessionStorage.clear();
    window.history.replaceState(null, '', '/submissions');
    mockHydrateFromServer.mockResolvedValue(null);
  });

  it('renders submissions table, detail links, and Open in editor draft saving', () => {
    renderWithTheme(<SubmissionsContent initialResponse={sampleResponse} />);

    expect(screen.getByRole('heading', { name: 'My Submissions' })).toBeInTheDocument();
    expect(screen.getByText('Problem #101')).toBeInTheDocument();
    expect(screen.getByText('Accepted')).toBeInTheDocument();
    expect(screen.getByText('Python')).toBeInTheDocument();
    expect(screen.getByText('5/5')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Details' })).toHaveAttribute(
      'href',
      '/submissions/sub-1'
    );

    const openBtn = screen.getByRole('link', { name: /Open in editor/i });
    expect(openBtn).toHaveAttribute('href', '/problems/101?submissionId=sub-1');
    fireEvent.click(openBtn);
    expect(readEditorDraft(101)).toEqual({
      code: 'print(42)',
      language: 'python',
      submissionId: 'sub-1',
    });
  });

  it('filters by language, status, and problemId and saves filters in the URL', async () => {
    mockGetHistory.mockResolvedValue(sampleResponse);

    renderWithTheme(<SubmissionsContent initialResponse={sampleResponse} />);

    fireEvent.change(screen.getByLabelText('Problem ID'), { target: { value: '101' } });
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));

    await waitFor(() => {
      expect(mockGetHistory).toHaveBeenCalledWith({ problemId: 101, page: 1, limit: 15 });
      expect(window.location.search).toBe('?problemId=101');
    });

    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Language' }));
    fireEvent.click(screen.getByRole('option', { name: 'Python' }));

    await waitFor(() => {
      expect(mockGetHistory).toHaveBeenLastCalledWith({
        problemId: 101,
        language: 'python',
        page: 1,
        limit: 15,
      });
      expect(window.location.search).toBe('?problemId=101&language=python');
    });

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

    await waitFor(() => {
      expect(window.location.search).toBe('');
    });
  });

  it('prompts sign in when unauthenticated', async () => {
    mockHydrateFromServer.mockResolvedValueOnce(null);

    renderWithTheme(<SubmissionsContent initialUnauthenticated />);

    await waitFor(() => {
      expect(screen.getByText('Sign in required')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
        'href',
        '/login?redirect=/submissions'
      );
    });
  });

  it('shows empty state when no submissions exist', () => {
    renderWithTheme(
      <SubmissionsContent
        initialResponse={{ items: [], page: 1, limit: 15, total: 0, totalPages: 0 }}
      />
    );

    expect(screen.getByText('No submissions found')).toBeInTheDocument();
  });
});
