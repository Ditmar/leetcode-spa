import '@testing-library/jest-dom/vitest';

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AuthContext } from '../../../services/auth/authContext';
import { submissionsService } from '../../../services/submissions/submissionsService';
import { ExecutionStatus } from '../../../services/submissions/submissionsService.constants';
import { SubmissionServiceError } from '../../../services/submissions/submissionsService.errors';

import { ProblemWorkspaceView } from './ProblemWorkspace';

import type { AuthContextValue } from '../../../services/auth/authContext';
import type { ProblemDetail } from '../../../services/problems/problemsService.types';
import type { ExecutionResult } from '../../../services/submissions/submissionsService.types';
import type { ReactNode } from 'react';

vi.mock('../../../services/submissions/submissionsService', () => ({
  submissionsService: {
    run: vi.fn(),
    submit: vi.fn(),
  },
}));

const starterCode = 'function twoSum(nums, target) {\n  // Code\n}';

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
  starterCode,
  acceptance: 49.5,
};

const acceptedResult: ExecutionResult = {
  status: ExecutionStatus.ACCEPTED,
  runtime: 12,
  memory: 2048,
  testResults: [
    {
      input: 'nums = [2,7,11,15], target = 9',
      expectedOutput: '[0,1]',
      actualOutput: '[0,1]',
      passed: true,
    },
  ],
};

function TestAuthProvider({
  children,
  initiallyAuthenticated = false,
}: {
  children: ReactNode;
  initiallyAuthenticated?: boolean;
}) {
  const [isAuthenticated, setIsAuthenticated] = useState(initiallyAuthenticated);
  const context: AuthContextValue = {
    user: null,
    isAuthenticated,
    isLoading: false,
    hydrationError: null,
    signIn: async () => setIsAuthenticated(true),
    signUp: async () => setIsAuthenticated(true),
    signOut: async () => setIsAuthenticated(false),
  };

  return <AuthContext.Provider value={context}>{children}</AuthContext.Provider>;
}

function renderWorkspace(isAuthenticated = false, onAccepted?: (problemId: number) => void) {
  return render(
    <TestAuthProvider initiallyAuthenticated={isAuthenticated}>
      <ProblemWorkspaceView
        problem={mockProblem}
        prevProblemId={undefined}
        nextProblemId={2}
        onAccepted={onAccepted}
      />
    </TestAuthProvider>
  );
}

describe('ProblemWorkspaceView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders problem header with title, difficulty, and navigation links', () => {
    renderWorkspace();

    expect(screen.getAllByText('1. Two Sum').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Easy').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByTestId('back-to-problems')).toHaveAttribute('href', '/problems');
    expect(screen.getByTestId('next-problem-link')).toHaveAttribute('href', '/problems/2');
  });

  it('renders previous problem link when prevProblemId is provided', () => {
    render(
      <TestAuthProvider>
        <ProblemWorkspaceView
          problem={{ ...mockProblem, id: 2 }}
          prevProblemId={1}
          nextProblemId={3}
        />
      </TestAuthProvider>
    );

    expect(screen.getByTestId('prev-problem-link')).toHaveAttribute('href', '/problems/1');
    expect(screen.getByTestId('next-problem-link')).toHaveAttribute('href', '/problems/3');
  });

  it('allows switching between Description and Submissions tabs', async () => {
    const actor = userEvent.setup();
    renderWorkspace();

    expect(screen.getByText(/Given an array of integers/)).toBeInTheDocument();

    const submissionsTab = screen.getByTestId('tab-submissions');
    await actor.click(submissionsTab);

    expect(screen.getByText('No Submissions Yet')).toBeInTheDocument();

    const descriptionTab = screen.getByTestId('tab-description');
    await actor.click(descriptionTab);

    expect(screen.getByText(/Given an array of integers/)).toBeInTheDocument();
  });

  it('renders code editor area with language selector, starter code, and action buttons', () => {
    renderWorkspace();

    expect(screen.getByTestId('language-select')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Code editor' })).toHaveValue(starterCode);
    expect(screen.getByTestId('run-code-button')).toBeInTheDocument();
    expect(screen.getByTestId('submit-code-button')).toBeInTheDocument();
  });

  it('runs the current code and displays the returned result', async () => {
    const actor = userEvent.setup();
    vi.mocked(submissionsService.run).mockResolvedValue(acceptedResult);
    renderWorkspace(true);

    const editor = screen.getByRole('textbox', { name: 'Code editor' });
    fireEvent.change(editor, { target: { value: 'function twoSum() { return [0, 1]; }' } });
    await actor.click(screen.getByTestId('run-code-button'));

    await waitFor(() => {
      expect(submissionsService.run).toHaveBeenCalledWith(
        {
          problemId: mockProblem.id,
          language: 'javascript',
          code: 'function twoSum() { return [0, 1]; }',
        },
        expect.any(AbortSignal),
        expect.any(Function)
      );
    });
    expect(await screen.findByText('Accepted')).toBeInTheDocument();
    expect(screen.getAllByText('[0,1]').length).toBeGreaterThanOrEqual(1);
  });

  it('submits the current code and hides returned test details', async () => {
    const actor = userEvent.setup();
    const onAccepted = vi.fn();
    vi.mocked(submissionsService.submit).mockResolvedValue({
      ...acceptedResult,
      id: 'submission-1',
      problemId: mockProblem.id,
      language: 'javascript',
      code: starterCode,
      submittedAt: '2025-01-01T00:00:00.000Z',
      totalTests: 1,
      passedTests: 1,
      testResults: [
        {
          input: 'secret input',
          expectedOutput: 'secret expected',
          actualOutput: 'secret actual',
          passed: true,
        },
      ],
    });
    renderWorkspace(true, onAccepted);

    await actor.click(screen.getByTestId('submit-code-button'));

    expect(await screen.findByText('Accepted')).toBeInTheDocument();
    expect(screen.getByText('Test 1: Passed')).toBeInTheDocument();
    expect(screen.queryByText('secret input')).not.toBeInTheDocument();
    expect(screen.queryByText('secret expected')).not.toBeInTheDocument();
    expect(screen.queryByText('secret actual')).not.toBeInTheDocument();
    expect(onAccepted).toHaveBeenCalledOnce();
    expect(onAccepted).toHaveBeenCalledWith(mockProblem.id);
    expect(submissionsService.submit).toHaveBeenCalledWith(
      {
        problemId: mockProblem.id,
        language: 'javascript',
        code: starterCode,
      },
      expect.any(AbortSignal),
      expect.any(Function)
    );
  });

  it.each([
    [429, 'Too many requests. Please wait a moment and try again.'],
    [408, 'The interface stopped waiting for this execution. It may still complete on the server.'],
  ])('shows a clear message for HTTP %i', async (status, message) => {
    const actor = userEvent.setup();
    vi.mocked(submissionsService.run).mockRejectedValue(
      new SubmissionServiceError(status, 'REQUEST_FAILED', 'Request failed')
    );
    renderWorkspace(true);

    await actor.click(screen.getByTestId('run-code-button'));

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.getByTestId('run-code-button')).toBeEnabled();
    expect(screen.getByTestId('submit-code-button')).toBeEnabled();
  });

  it('disables both actions while running and clears loading when cancelled', async () => {
    const actor = userEvent.setup();
    let resolveRun!: (result: ExecutionResult) => void;
    vi.mocked(submissionsService.run).mockImplementation(async (_payload, _signal, onProgress) => {
      onProgress?.(ExecutionStatus.PENDING);
      onProgress?.(ExecutionStatus.RUNNING);
      return await new Promise<ExecutionResult>((resolve) => {
        resolveRun = resolve;
      });
    });
    renderWorkspace(true);

    await actor.click(screen.getByTestId('run-code-button'));

    expect(await screen.findByText(/Running… 0s elapsed/)).toBeInTheDocument();
    expect(screen.getByTestId('run-code-button')).toBeDisabled();
    expect(screen.getByTestId('submit-code-button')).toBeDisabled();
    await actor.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.getByText('Execution cancelled.')).toBeInTheDocument();
    expect(screen.getByTestId('run-code-button')).toBeEnabled();
    expect(screen.getByTestId('submit-code-button')).toBeEnabled();

    await act(async () => {
      resolveRun(acceptedResult);
    });
    expect(screen.queryByTestId('execution-status')).not.toBeInTheDocument();
  });

  it('retries the pending action once after authentication', async () => {
    const actor = userEvent.setup();
    vi.mocked(submissionsService.run)
      .mockRejectedValueOnce(new SubmissionServiceError(401, 'UNAUTHORIZED', 'Unauthorized'))
      .mockResolvedValueOnce(acceptedResult);
    render(
      <TestAuthProvider>
        <ProblemWorkspaceView problem={mockProblem} />
      </TestAuthProvider>
    );

    await actor.click(screen.getByTestId('run-code-button'));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();

    const email = screen.getByRole('textbox', { name: 'Email' });
    await actor.type(email, 'person@example.com');
    await actor.type(screen.getByLabelText(/Password/), 'password123');
    await actor.click(screen.getAllByRole('button', { name: /^Sign in$/ })[1]);

    await waitFor(() => expect(submissionsService.run).toHaveBeenCalledTimes(2));
    expect(await screen.findByText('Accepted')).toBeInTheDocument();
  });

});
