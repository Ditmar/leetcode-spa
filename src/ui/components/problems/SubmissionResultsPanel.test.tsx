import '@testing-library/jest-dom/vitest';

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ExecutionStatus } from '../../../services/submissions/submissionsService.constants';

import SubmissionResultsPanel from './SubmissionResultsPanel';

describe('SubmissionResultsPanel', () => {
  it('shows visible example details for a run', () => {
    render(
      <SubmissionResultsPanel
        action="run"
        elapsedSeconds={0}
        isRunning={false}
        onCancel={vi.fn()}
        result={{
          status: 'accepted',
          runtime: 12,
          memory: 2048,
          testResults: [
            {
              input: 'visible input',
              expectedOutput: 'expected output',
              actualOutput: 'actual output',
              passed: true,
            },
          ],
        }}
      />
    );

    expect(screen.getByText('Accepted')).toBeInTheDocument();
    expect(screen.getByText('Runtime: 12 ms')).toBeInTheDocument();
    expect(screen.getByText('Memory: 2048')).toBeInTheDocument();
    expect(screen.getByText('visible input')).toBeInTheDocument();
    expect(screen.getByText('expected output')).toBeInTheDocument();
    expect(screen.getByText('actual output')).toBeInTheDocument();
  });

  it('hides test inputs and outputs for submit results', () => {
    render(
      <SubmissionResultsPanel
        action="submit"
        elapsedSeconds={0}
        isRunning={false}
        onCancel={vi.fn()}
        result={{
          status: 'wrong_answer',
          testResults: [
            {
              input: 'hidden input',
              expectedOutput: 'hidden expected output',
              actualOutput: 'hidden actual output',
              passed: false,
            },
          ],
        }}
      />
    );

    expect(screen.getByText('Test 1: Failed')).toBeInTheDocument();
    expect(screen.queryByText('hidden input')).not.toBeInTheDocument();
    expect(screen.queryByText('hidden expected output')).not.toBeInTheDocument();
    expect(screen.queryByText('hidden actual output')).not.toBeInTheDocument();
  });

  it('offers retry for a system error', () => {
    const onRetry = vi.fn();
    render(
      <SubmissionResultsPanel
        action="submit"
        elapsedSeconds={0}
        isRunning={false}
        onCancel={vi.fn()}
        onRetry={onRetry}
        result={{ status: 'system_error', testResults: [] }}
      />
    );

    expect(screen.getByText('We could not run your code. Try again.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('announces execution progress and allows cancellation', () => {
    const onCancel = vi.fn();
    render(
      <SubmissionResultsPanel
        action={null}
        elapsedSeconds={3}
        isRunning
        onCancel={onCancel}
        result={null}
      />
    );

    const progressMessage = screen.getByText('Executing your code… 3s elapsed.');
    expect(progressMessage.closest('[aria-live="polite"]')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('distinguishes queued and running polling states', () => {
    const props = {
      action: null,
      elapsedSeconds: 4,
      isRunning: true,
      onCancel: vi.fn(),
      result: null,
    };
    const { rerender } = render(
      <SubmissionResultsPanel {...props} progressStatus={ExecutionStatus.PENDING} />
    );

    expect(screen.getByText('In queue… 4s elapsed.')).toBeInTheDocument();

    rerender(<SubmissionResultsPanel {...props} progressStatus={ExecutionStatus.RUNNING} />);

    expect(screen.getByText('Running… 4s elapsed.')).toBeInTheDocument();
  });

  it('resets the selected example when a new run result arrives', () => {
    const { rerender } = render(
      <SubmissionResultsPanel
        action="run"
        elapsedSeconds={0}
        isRunning={false}
        onCancel={vi.fn()}
        result={{
          status: 'wrong_answer',
          testResults: [
            { input: 'first input', expectedOutput: 'one', actualOutput: 'one', passed: true },
            { input: 'second input', expectedOutput: 'two', actualOutput: 'wrong', passed: false },
          ],
        }}
      />
    );

    fireEvent.click(screen.getByRole('tab', { name: 'Example 2: Failed' }));
    expect(screen.getByText('second input')).toBeInTheDocument();

    rerender(
      <SubmissionResultsPanel
        action="run"
        elapsedSeconds={0}
        isRunning={false}
        onCancel={vi.fn()}
        result={{
          status: 'accepted',
          testResults: [
            { input: 'new first input', expectedOutput: 'one', actualOutput: 'one', passed: true },
          ],
        }}
      />
    );

    expect(screen.getByRole('tab', { name: 'Example 1: Passed' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(screen.getByText('new first input')).toBeInTheDocument();
  });
});
