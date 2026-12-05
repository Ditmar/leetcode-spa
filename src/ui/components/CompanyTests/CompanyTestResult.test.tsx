import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { testResultsService } from '../../../services/tests/testResultsService';

import { CompanyTestResultContent } from './CompanyTestResult';

import type { TestResult } from '../../../services/tests/testResultsService';

vi.mock('../../../services/tests/testResultsService', () => ({
  testResultsService: { get: vi.fn() },
}));
const result: TestResult = {
  submissionId: 'submission',
  test: { id: 'test', name: 'Arrays' },
  score: 2,
  maxScore: 2,
  submittedAt: '2026-12-04T12:00:00Z',
  questions: [
    {
      id: 'one',
      type: 'MCQ',
      text: '<img src=x>',
      points: 2,
      options: [{ id: 'A', text: 'Alpha' }],
      correctAnswer: ['A'],
      answer: { selectedOptions: ['A'], code: null, language: null, isCorrect: true, points: 2 },
    },
  ],
};
describe('saved test result page', () => {
  beforeEach(() => vi.resetAllMocks());
  it('reloads the persisted result on remount and displays safe question-level review', async () => {
    vi.mocked(testResultsService.get).mockResolvedValue(result);
    const first = render(<CompanyTestResultContent submissionId="submission" />);
    expect(await screen.findByText('Passed')).toBeInTheDocument();
    expect(screen.getByText('Your answer: Alpha')).toBeInTheDocument();
    expect(screen.getByText('Correct answers: Alpha')).toBeInTheDocument();
    expect(screen.getByText('<img src=x>')).toBeInTheDocument();
    expect(document.querySelector('img')).toBeNull();
    first.unmount();
    render(<CompanyTestResultContent submissionId="submission" />);
    await screen.findByText('Passed');
    expect(testResultsService.get).toHaveBeenCalledTimes(2);
  });
  it('shows pending grading instead of an invented failure', async () => {
    vi.mocked(testResultsService.get).mockResolvedValue({
      ...result,
      score: 0,
      questions: [
        {
          ...result.questions[0],
          answer: { ...result.questions[0].answer!, isCorrect: null, points: null },
        },
      ],
    });
    render(<CompanyTestResultContent submissionId="submission" />);
    await screen.findByText('Grading pending');
    expect(screen.getByText(/Pending \/ 2 points/)).toBeInTheDocument();
    expect(screen.queryByText('Not passed')).not.toBeInTheDocument();
  });
  it('distinguishes a missing result from a service error and retries', async () => {
    vi.mocked(testResultsService.get)
      .mockRejectedValueOnce({ status: 404 })
      .mockRejectedValueOnce({ status: 503 })
      .mockResolvedValue(result);
    render(<CompanyTestResultContent submissionId="submission" />);
    await screen.findByText('Result not found or unavailable for this account.');
    await userEvent.click(screen.getByRole('button', { name: 'Retry result' }));
    await screen.findByText('Unable to load your result. Please retry.');
    await userEvent.click(screen.getByRole('button', { name: 'Retry result' }));
    await screen.findByText('Passed');
  });
  it('aborts the old request and ignores a late response for a different submission', async () => {
    let resolveOld!: (value: TestResult) => void;
    vi.mocked(testResultsService.get)
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveOld = resolve;
          })
      )
      .mockResolvedValue({ ...result, test: { id: 'test2', name: 'Second' } });
    const { rerender } = render(<CompanyTestResultContent submissionId="old" />);
    await waitFor(() => expect(testResultsService.get).toHaveBeenCalledOnce());
    const signal = vi.mocked(testResultsService.get).mock.calls[0][1]?.signal;
    rerender(<CompanyTestResultContent submissionId="new" />);
    await screen.findByRole('heading', { name: 'Second — result' });
    expect(signal?.aborted).toBe(true);
    resolveOld(result);
    await waitFor(() =>
      expect(screen.queryByRole('heading', { name: 'Arrays — result' })).not.toBeInTheDocument()
    );
  });
});
