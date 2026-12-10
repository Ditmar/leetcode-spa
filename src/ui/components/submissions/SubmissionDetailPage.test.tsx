import '@testing-library/jest-dom/vitest';

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { problemsService } from '../../../services/problems/problemsService';
import { submissionsService } from '../../../services/submissions/submissionsService';
import { ExecutionStatus } from '../../../services/submissions/submissionsService.constants';
import { SubmissionServiceError } from '../../../services/submissions/submissionsService.errors';

import { SubmissionDetailPageView } from './SubmissionDetailPage';

import type { Submission } from '../../../services/submissions/submissionsService.types';

vi.mock('../../../services/submissions/submissionsService', () => ({
  submissionsService: {
    getById: vi.fn(),
  },
}));

vi.mock('../../../services/problems/problemsService', () => ({
  problemsService: {
    getProblemById: vi.fn(),
  },
}));

const mockSubmission: Submission = {
  id: 'sub-77',
  problemId: 1,
  language: 'cpp',
  code: 'int main() { return 0; }',
  status: ExecutionStatus.ACCEPTED,
  runtime: 4,
  memory: 800,
  submittedAt: '2026-07-02T10:00:00.000Z',
  totalTests: 10,
  passedTests: 10,
  testResults: [],
};

describe('SubmissionDetailPageView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  it('loads submission by ID and renders detail view with Open in editor', async () => {
    const actor = userEvent.setup();
    const navigate = vi.fn();
    vi.mocked(submissionsService.getById).mockResolvedValue(mockSubmission);
    vi.mocked(problemsService.getProblemById).mockResolvedValue({
      id: 1,
      title: 'Two Sum',
      difficulty: 'Easy',
      tags: ['Array'],
      description: 'Desc',
      examples: [],
      constraints: [],
    });

    render(<SubmissionDetailPageView submissionId="sub-77" navigate={navigate} />);

    expect(await screen.findByTestId('submission-detail-view')).toBeInTheDocument();
    await waitFor(() =>
      expect(submissionsService.getById).toHaveBeenCalledWith('sub-77', expect.any(AbortSignal))
    );
    expect(screen.getByTestId('readonly-code-editor')).toHaveTextContent(
      'int main() { return 0; }'
    );

    await actor.click(screen.getByTestId('open-in-editor-button'));
    expect(navigate).toHaveBeenCalledWith('/problems/1?submissionId=sub-77&language=cpp');
  });

  it('shows not-found message when submission belongs to another user or does not exist (404)', async () => {
    vi.mocked(submissionsService.getById).mockRejectedValue(
      new SubmissionServiceError(404, 'NOT_FOUND', 'Submission not found')
    );

    render(<SubmissionDetailPageView submissionId="other-user-sub" />);

    expect(await screen.findByTestId('submission-detail-not-found')).toBeInTheDocument();
  });

  it('shows sign-in prompt when API returns 401', async () => {
    vi.mocked(submissionsService.getById).mockRejectedValue(
      new SubmissionServiceError(401, 'UNAUTHORIZED', 'Unauthorized')
    );

    render(<SubmissionDetailPageView submissionId="sub-77" />);

    expect(await screen.findByTestId('submission-detail-unauthorized')).toBeInTheDocument();
  });
});
