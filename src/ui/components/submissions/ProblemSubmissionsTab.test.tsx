import '@testing-library/jest-dom/vitest';

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { submissionsService } from '../../../services/submissions/submissionsService';
import { ExecutionStatus } from '../../../services/submissions/submissionsService.constants';
import { SubmissionServiceError } from '../../../services/submissions/submissionsService.errors';

import ProblemSubmissionsTab from './ProblemSubmissionsTab';

import type { AuthUser } from '../../../services/auth/authService.types';
import type { Submission } from '../../../services/submissions/submissionsService.types';

vi.mock('../../../services/submissions/submissionsService', () => ({
  submissionsService: {
    getHistory: vi.fn(),
    getById: vi.fn(),
  },
}));

const mockUser: AuthUser = {
  id: 'user-1',
  username: 'alice',
  email: 'alice@example.com',
  role: 'user',
};

const mockSubmission: Submission = {
  id: 'sub-1',
  problemId: 1,
  language: 'javascript',
  code: 'function twoSum() { return [0, 1]; }',
  status: ExecutionStatus.ACCEPTED,
  runtime: 12,
  memory: 1536,
  submittedAt: '2026-07-01T12:00:00.000Z',
  totalTests: 5,
  passedTests: 5,
  testResults: [],
};

describe('ProblemSubmissionsTab', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  it('shows sign-in prompt and does not fetch when user is not logged in', () => {
    render(<ProblemSubmissionsTab problemId={1} user={null} onOpenInEditor={vi.fn()} />);

    expect(screen.getByTestId('problem-submissions-signin-prompt')).toBeInTheDocument();
    expect(screen.getByTestId('problem-submissions-signin-link')).toHaveAttribute(
      'href',
      '/login?redirect=%2Fproblems%2F1'
    );
    expect(submissionsService.getHistory).not.toHaveBeenCalled();
  });

  it('fetches and lists the signed-in user submissions for the problem', async () => {
    vi.mocked(submissionsService.getHistory).mockResolvedValue({
      items: [mockSubmission],
      page: 1,
      limit: 10,
      total: 1,
      totalPages: 1,
    });

    render(<ProblemSubmissionsTab problemId={1} user={mockUser} onOpenInEditor={vi.fn()} />);

    expect(await screen.findByTestId('problem-submission-row-sub-1')).toBeInTheDocument();
    expect(submissionsService.getHistory).toHaveBeenCalledWith(
      { problemId: 1, page: 1, limit: 10 },
      expect.any(AbortSignal)
    );
    expect(screen.getByText('Accepted')).toBeInTheDocument();
    expect(screen.getByText('JavaScript')).toBeInTheDocument();
  });

  it('opens submission detail view via getById and supports Open in editor', async () => {
    const actor = userEvent.setup();
    const onOpenInEditor = vi.fn();
    vi.mocked(submissionsService.getHistory).mockResolvedValue({
      items: [mockSubmission],
      page: 1,
      limit: 10,
      total: 1,
      totalPages: 1,
    });
    vi.mocked(submissionsService.getById).mockResolvedValue(mockSubmission);

    render(<ProblemSubmissionsTab problemId={1} user={mockUser} onOpenInEditor={onOpenInEditor} />);

    await actor.click(await screen.findByTestId('view-submission-sub-1'));

    expect(await screen.findByTestId('problem-submission-detail-panel')).toBeInTheDocument();
    await waitFor(() => expect(submissionsService.getById).toHaveBeenCalledWith('sub-1'));
    expect(screen.getByTestId('readonly-code-editor')).toHaveTextContent(
      'function twoSum() { return [0, 1]; }'
    );

    await actor.click(screen.getByTestId('open-in-editor-button'));
    expect(onOpenInEditor).toHaveBeenCalledWith(mockSubmission);
  });

  it('transitions to sign-in prompt if API returns 401', async () => {
    vi.mocked(submissionsService.getHistory).mockRejectedValue(
      new SubmissionServiceError(401, 'UNAUTHORIZED', 'Unauthorized')
    );

    render(<ProblemSubmissionsTab problemId={1} user={mockUser} onOpenInEditor={vi.fn()} />);

    expect(await screen.findByTestId('problem-submissions-signin-prompt')).toBeInTheDocument();
  });
});
