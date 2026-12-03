import '@testing-library/jest-dom/vitest';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ExecutionStatus } from '../../../services/submissions/submissionsService.constants';

import { ProblemWorkspaceView } from './ProblemWorkspace';

import type { ProblemDetail } from '../../../services/problems/problemsService.types';
import type { ExecutionResult } from '../../../services/submissions/submissionsService.types';

vi.mock('../../../services/submissions/submissionsService', () => ({
  submissionsService: {
    run: vi.fn(),
    submit: vi.fn(),
  },
}));

const { submissionsService } = await import('../../../services/submissions/submissionsService');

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

describe('ProblemWorkspaceView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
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

  it('allows switching between Description and Submissions tabs', async () => {
    const actor = userEvent.setup();
    render(<ProblemWorkspaceView problem={mockProblem} />);

    expect(screen.getByText(/Given an array of integers/)).toBeInTheDocument();

    const submissionsTab = screen.getByTestId('tab-submissions');
    await actor.click(submissionsTab);

    expect(screen.getByText('No Submissions Yet')).toBeInTheDocument();

    const descriptionTab = screen.getByTestId('tab-description');
    await actor.click(descriptionTab);

    expect(screen.getByText(/Given an array of integers/)).toBeInTheDocument();
  });

  it('renders code editor area with language selector, starter code, and action buttons', () => {
    render(<ProblemWorkspaceView problem={mockProblem} />);

    expect(screen.getByTestId('language-select')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Code editor' })).toHaveValue(
      'function twoSum(nums, target) {\n  // Code\n}'
    );
    expect(screen.getByTestId('run-code-button')).toBeInTheDocument();
    expect(screen.getByTestId('submit-code-button')).toBeInTheDocument();
  });

  it('runs the edited code and displays the execution result', async () => {
    const actor = userEvent.setup();
    const code = 'return 42;';
    const result: ExecutionResult = {
      status: ExecutionStatus.ACCEPTED,
      testResults: [
        { input: '[2, 7], 9', expectedOutput: '[0, 1]', actualOutput: '[0, 1]', passed: true },
      ],
    };
    vi.mocked(submissionsService.run).mockResolvedValue(result);
    render(<ProblemWorkspaceView problem={mockProblem} />);

    const editor = screen.getByRole('textbox', { name: 'Code editor' });
    await actor.clear(editor);
    await actor.type(editor, code);
    await actor.click(screen.getByTestId('run-code-button'));

    expect(submissionsService.run).toHaveBeenCalledWith(
      { problemId: 1, language: 'javascript', code },
      expect.any(AbortSignal)
    );
    expect(await screen.findByText('Accepted')).toBeInTheDocument();
    expect(screen.getByText('1 / 1 tests passed')).toBeInTheDocument();
  });

  it('submits the current code and surfaces execution errors', async () => {
    const actor = userEvent.setup();
    vi.mocked(submissionsService.submit).mockRejectedValue(new Error('Submission unavailable'));
    render(<ProblemWorkspaceView problem={mockProblem} />);

    await actor.click(screen.getByTestId('submit-code-button'));

    expect(submissionsService.submit).toHaveBeenCalledWith(
      { problemId: 1, language: 'javascript', code: mockProblem.starterCode },
      expect.any(AbortSignal)
    );
    expect(await screen.findByRole('alert')).toHaveTextContent('Submission unavailable');
  });
});
