import '@testing-library/jest-dom/vitest';

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { submissionsService } from '../../../services/submissions/submissionsService';
import { ExecutionStatus } from '../../../services/submissions/submissionsService.constants';

import { ProblemWorkspaceView } from './ProblemWorkspace';

import type { AuthUser } from '../../../services/auth/authService.types';
import type { ProblemDetail } from '../../../services/problems/problemsService.types';
import type { Submission } from '../../../services/submissions/submissionsService.types';

vi.mock('../../../services/submissions/submissionsService', () => ({
  submissionsService: {
    getHistory: vi.fn(),
    getById: vi.fn(),
  },
}));

const mockProblem: ProblemDetail = {
  id: 1,
  title: 'Two Sum',
  difficulty: 'Easy',
  tags: ['Array', 'Hash Table'],
  description: 'Given an array of integers `nums` and an integer `target`, return indices.',
  examples: [
    {
      input: 'nums = [2,7,11,15], target = 9',
      output: '[0,1]',
      explanation: 'nums[0] + nums[1] == 9',
    },
  ],
  constraints: ['2 <= nums.length <= 10^4'],
  starterCode: 'function twoSum(nums, target) {\n  // Code\n}',
  acceptance: 49.5,
};

const mockUser: AuthUser = {
  id: 'user-1',
  username: 'alice',
  email: 'alice@example.com',
  role: 'user',
};

const mockSubmission: Submission = {
  id: 'sub-99',
  problemId: 1,
  language: 'python',
  code: 'class Solution:\n    def twoSum(self, nums, target):\n        return [0, 1]',
  status: ExecutionStatus.ACCEPTED,
  runtime: 15,
  memory: 1024,
  submittedAt: '2026-06-15T14:30:00.000Z',
  totalTests: 5,
  passedTests: 5,
  testResults: [],
};

describe('ProblemWorkspaceView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    window.history.replaceState({}, '', '/problems/1');
  });

  it('renders problem header with title, difficulty, and navigation links', () => {
    render(
      <ProblemWorkspaceView problem={mockProblem} prevProblemId={undefined} nextProblemId={2} />
    );

    expect(screen.getAllByText('1. Two Sum').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Easy').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByTestId('back-to-problems')).toHaveAttribute('href', '/problems');
    expect(screen.getByTestId('next-problem-link')).toHaveAttribute('href', '/problems/2');
  });

  it('renders previous problem link when prevProblemId is provided', () => {
    render(
      <ProblemWorkspaceView
        problem={{ ...mockProblem, id: 2 }}
        prevProblemId={1}
        nextProblemId={3}
      />
    );

    expect(screen.getByTestId('prev-problem-link')).toHaveAttribute('href', '/problems/1');
    expect(screen.getByTestId('next-problem-link')).toHaveAttribute('href', '/problems/3');
  });

  it('shows sign-in prompt in Submissions tab when user is logged out', async () => {
    const actor = userEvent.setup();
    render(<ProblemWorkspaceView problem={mockProblem} />);

    expect(screen.getByText(/Given an array of integers/)).toBeInTheDocument();

    const submissionsTab = screen.getByTestId('tab-submissions');
    await actor.click(submissionsTab);

    expect(screen.getByTestId('problem-submissions-signin-prompt')).toBeInTheDocument();

    const descriptionTab = screen.getByTestId('tab-description');
    await actor.click(descriptionTab);

    expect(screen.getByText(/Given an array of integers/)).toBeInTheDocument();
  });

  it('loads user submissions in Submissions tab and reuses code via Open in editor', async () => {
    const actor = userEvent.setup();
    vi.mocked(submissionsService.getHistory).mockResolvedValue({
      items: [mockSubmission],
      page: 1,
      limit: 10,
      total: 1,
      totalPages: 1,
    });

    render(<ProblemWorkspaceView problem={mockProblem} user={mockUser} />);

    await actor.click(screen.getByTestId('tab-submissions'));
    expect(await screen.findByTestId('problem-submission-row-sub-99')).toBeInTheDocument();

    await actor.click(screen.getByTestId('open-submission-sub-99'));

    expect(screen.getByTestId('workspace-code-content')).toHaveTextContent('def twoSum');
    expect(screen.getByTestId('loaded-submission-notice')).toHaveTextContent(
      'Loaded Python code from submission #sub-99.'
    );
  });

  it('loads submission code automatically when ?submissionId query param is present', async () => {
    window.history.replaceState({}, '', '/problems/1?submissionId=sub-99&language=python');
    vi.mocked(submissionsService.getById).mockResolvedValue(mockSubmission);

    render(<ProblemWorkspaceView problem={mockProblem} user={mockUser} />);

    await waitFor(() =>
      expect(submissionsService.getById).toHaveBeenCalledWith('sub-99', expect.any(AbortSignal))
    );
    expect(await screen.findByTestId('loaded-submission-notice')).toHaveTextContent(
      'Loaded Python code from submission #sub-99.'
    );
    expect(screen.getByTestId('workspace-code-content')).toHaveTextContent('def twoSum');
  });

  it('renders code editor area with language selector, starter code, and action buttons', () => {
    render(<ProblemWorkspaceView problem={mockProblem} />);

    expect(screen.getByTestId('language-select')).toBeInTheDocument();
    expect(screen.getByText(/function twoSum\(nums, target\)/)).toBeInTheDocument();
    expect(screen.getByTestId('run-code-button')).toBeInTheDocument();
    expect(screen.getByTestId('submit-code-button')).toBeInTheDocument();
  });
});
