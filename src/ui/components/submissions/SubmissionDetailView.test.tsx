import '@testing-library/jest-dom/vitest';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ExecutionStatus } from '../../../services/submissions/submissionsService.constants';

import SubmissionDetailView from './SubmissionDetailView';
import { loadSubmissionDraft } from './submissionDraftBridge';

import type { Submission } from '../../../services/submissions/submissionsService.types';

const mockSubmission: Submission = {
  id: 'sub-101',
  problemId: 1,
  language: 'python',
  code: 'def two_sum(nums, target):\n    return [0, 1]',
  status: ExecutionStatus.WRONG_ANSWER,
  runtime: 24,
  memory: 2048,
  submittedAt: '2026-06-15T14:30:00.000Z',
  totalTests: 3,
  passedTests: 2,
  stderr: 'AssertionError on case 3',
  stdout: 'debug line',
  testResults: [
    {
      input: '[2,7,11,15], 9',
      expectedOutput: '[0,1]',
      actualOutput: '[0,1]',
      passed: true,
      runtime: 8,
    },
    {
      input: '[3,2,4], 6',
      expectedOutput: '[1,2]',
      actualOutput: '[0,1]',
      passed: false,
      runtime: 9,
    },
    {
      input: '',
      expectedOutput: '',
      actualOutput: '',
      passed: true,
    },
  ],
};

describe('SubmissionDetailView', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders status, metrics, local time element, read-only code, stderr, stdout, and test cases', () => {
    render(<SubmissionDetailView submission={mockSubmission} problemTitle="Two Sum" />);

    expect(screen.getByTestId('submission-detail-status')).toHaveTextContent('Wrong Answer');
    expect(screen.getByTestId('submission-detail-runtime')).toHaveTextContent('24 ms');
    expect(screen.getByTestId('submission-detail-memory')).toHaveTextContent('2.0 MB');
    expect(screen.getByTestId('submission-detail-tests')).toHaveTextContent('2 / 3 passed');

    const dateEl = screen.getByTestId('submission-detail-date');
    expect(dateEl.tagName.toLowerCase()).toBe('time');
    expect(dateEl).toHaveAttribute('datetime', '2026-06-15T14:30:00.000Z');

    const codeRegion = screen.getByRole('textbox', {
      name: /Submitted Python code \(read-only\)/i,
    });
    expect(codeRegion).toHaveAttribute('aria-readonly', 'true');
    expect(codeRegion).toHaveTextContent('def two_sum(nums, target):');
    expect(codeRegion).toHaveTextContent('return [0, 1]');

    expect(screen.getByTestId('submission-detail-stderr')).toHaveTextContent(
      'AssertionError on case 3'
    );
    expect(screen.getByTestId('submission-detail-stdout')).toHaveTextContent('debug line');
    expect(screen.getByText('Case #1')).toBeInTheDocument();
    expect(screen.getByText('Case #2')).toBeInTheDocument();
    expect(screen.getByText('Case #3 (Hidden)')).toBeInTheDocument();
    expect(screen.getByTestId('submission-problem-link')).toHaveAttribute('href', '/problems/1');
  });

  it('saves draft and calls onOpenInEditor when Open in editor is clicked', async () => {
    const user = userEvent.setup();
    const onOpenInEditor = vi.fn();

    render(<SubmissionDetailView submission={mockSubmission} onOpenInEditor={onOpenInEditor} />);

    await user.click(screen.getByTestId('open-in-editor-button'));

    expect(loadSubmissionDraft(1, 'python')).toBe(mockSubmission.code);
    expect(onOpenInEditor).toHaveBeenCalledWith(mockSubmission);
  });

  it('saves draft and navigates to the problem URL when no onOpenInEditor callback is provided', async () => {
    const user = userEvent.setup();
    const navigate = vi.fn();

    render(<SubmissionDetailView submission={mockSubmission} navigate={navigate} />);

    await user.click(screen.getByTestId('open-in-editor-button'));

    expect(loadSubmissionDraft(1, 'python')).toBe(mockSubmission.code);
    expect(navigate).toHaveBeenCalledWith('/problems/1?submissionId=sub-101&language=python');
  });
});
