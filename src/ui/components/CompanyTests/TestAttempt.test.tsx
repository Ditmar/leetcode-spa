import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import TestAttempt from './TestAttempt';

import type { AttemptSession, AttemptTransport } from './TestAttempt';

const result = {
  submissionId: 'result',
  score: 2,
  maxScore: 3,
  percentage: 200 / 3,
  passed: false,
  breakdown: { correct: 1, incorrect: 1, total: 2 },
};
const session: AttemptSession = {
  id: 'same-session',
  remainingSeconds: () => 60,
  questions: [
    {
      id: 'one',
      prompt: 'Single answer',
      type: 'single',
      options: [
        { id: 'a', label: 'Alpha' },
        { id: 'b', label: 'Beta' },
      ],
    },
    {
      id: 'two',
      prompt: 'Multiple answers',
      type: 'multiple',
      options: [
        { id: 'c', label: 'Charlie' },
        { id: 'd', label: 'Delta' },
      ],
    },
  ],
  answers: [{ questionId: 'one', selectedOptions: ['a'] }],
};
function makeTransport(): AttemptTransport {
  return {
    resume: vi.fn().mockResolvedValue(session),
    save: vi.fn().mockResolvedValue(undefined),
    submit: vi.fn().mockResolvedValue(result),
  };
}

describe('integrated test attempt', () => {
  it('reopens the result after the server finalized an expired session', async () => {
    const transport = makeTransport();
    vi.mocked(transport.resume).mockResolvedValue({
      id: 'same-session',
      completed: result,
      questions: [],
      answers: [],
      remainingSeconds: () => 0,
    });
    render(<TestAttempt transport={transport} />);
    expect(await screen.findByRole('heading', { name: 'Test result' })).toBeInTheDocument();
    expect(transport.submit).not.toHaveBeenCalled();
    expect(screen.getByRole('link', { name: 'View saved result' })).toHaveAttribute(
      'href',
      '/tests/results/result'
    );
  });
  it('recovers answers, navigates, saves multiple choices, confirms and displays the real returned result', async () => {
    const transport = makeTransport();
    const user = userEvent.setup();
    render(<TestAttempt transport={transport} />);
    expect(await screen.findByRole('radio', { name: 'Alpha' })).toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('checkbox', { name: 'Charlie' }));
    await user.click(screen.getByRole('checkbox', { name: 'Delta' }));
    await user.click(screen.getByRole('button', { name: 'Submit test' }));
    expect(transport.submit).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toHaveTextContent('2 of 2 questions answered');
    await user.click(screen.getByRole('button', { name: 'Confirm submission' }));
    expect(await screen.findByRole('heading', { name: 'Test result' })).toBeInTheDocument();
    expect(transport.save).toHaveBeenCalledWith(
      'same-session',
      [{ questionId: 'two', selectedOptions: ['c', 'd'] }],
      expect.any(AbortSignal)
    );
    expect(transport.submit).toHaveBeenCalledWith(
      'same-session',
      [...session.answers, { questionId: 'two', selectedOptions: ['c', 'd'] }],
      expect.any(AbortSignal)
    );
    expect(screen.getByText('Not passed')).toBeInTheDocument();
    const leave = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(leave);
    expect(leave.defaultPrevented).toBe(false);
  });

  it('keeps edited choices when save fails, retries them and never submits before saving succeeds', async () => {
    const transport = makeTransport();
    vi.mocked(transport.save).mockRejectedValueOnce(new Error('offline'));
    render(<TestAttempt transport={transport} />);
    await userEvent.click(await screen.findByRole('radio', { name: 'Beta' }));
    await userEvent.click(screen.getByRole('button', { name: 'Submit test' }));
    await userEvent.click(screen.getByRole('button', { name: 'Confirm submission' }));
    await screen.findByText(/Submission was not confirmed/);
    expect(transport.submit).not.toHaveBeenCalled();
    expect(await screen.findByRole('radio', { name: 'Beta' })).toBeChecked();
    await userEvent.click(screen.getByRole('button', { name: 'Retry saving' }));
    await screen.findByText('All changes saved');
    expect(transport.save).toHaveBeenCalledTimes(2);
  });

  it('does not start or replace a session when recovery fails', async () => {
    const transport = makeTransport();
    vi.mocked(transport.resume).mockRejectedValueOnce({ status: 404 });
    render(<TestAttempt transport={transport} />);
    await userEvent.click(await screen.findByRole('button', { name: 'Retry recovery' }));
    await screen.findByRole('radio', { name: 'Alpha' });
    expect(transport.resume).toHaveBeenCalledTimes(2);
    expect(transport.submit).not.toHaveBeenCalled();
  });

  it('resynchronizes the server clock without overwriting unsaved local selections', async () => {
    const transport = makeTransport();
    vi.mocked(transport.resume)
      .mockResolvedValueOnce(session)
      .mockResolvedValue({ ...session, remainingSeconds: () => 30 });
    render(<TestAttempt transport={transport} />);
    await userEvent.click(await screen.findByRole('radio', { name: 'Beta' }));
    fireEvent(window, new Event('focus'));
    await waitFor(() => expect(transport.resume).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.getByRole('timer')).toHaveTextContent('0:30'));
    expect(screen.getByRole('radio', { name: 'Beta' })).toBeChecked();
  });

  it('attempts expiry submission once, locks editing, retains failures and allows an explicit retry', async () => {
    const transport = makeTransport();
    let seconds = 10;
    vi.mocked(transport.resume).mockResolvedValue({
      ...session,
      answers: [],
      remainingSeconds: () => seconds,
    });
    vi.mocked(transport.submit).mockRejectedValueOnce({ status: 403 });
    vi.useFakeTimers();
    let unmount = () => {};
    try {
      await act(async () => {
        ({ unmount } = render(<TestAttempt transport={transport} />));
      });
      expect(screen.getByRole('radio', { name: 'Alpha' })).toBeInTheDocument();
      seconds = 0;
      await act(async () => {
        await vi.advanceTimersByTimeAsync(1000);
      });
      expect(transport.submit).toHaveBeenCalledOnce();
      expect(transport.submit).toHaveBeenCalledWith('same-session', [], expect.any(AbortSignal));
      expect(screen.getByRole('radio', { name: 'Alpha' })).toBeDisabled();
      expect(screen.getByRole('alert')).toHaveTextContent('Time is over');
      await act(async () => {
        await vi.advanceTimersByTimeAsync(2000);
      });
      expect(transport.submit).toHaveBeenCalledOnce();
      fireEvent.click(screen.getByRole('button', { name: 'Retry submission' }));
      await act(async () => {});
      expect(transport.submit).toHaveBeenCalledTimes(2);
      expect(screen.getByRole('heading', { name: 'Test result' })).toBeInTheDocument();
    } finally {
      unmount();
      vi.useRealTimers();
    }
  });

  it('uses the injected shared programming editor and never submits without it', async () => {
    const transport = makeTransport();
    vi.mocked(transport.resume).mockResolvedValue({
      ...session,
      questions: [
        { id: 'one', prompt: 'Program', type: 'programming', options: [], starterCode: 'start' },
      ],
      answers: [],
      remainingSeconds: () => 0,
    });
    render(<TestAttempt transport={transport} />);
    await screen.findByText('Program');
    expect(screen.getByRole('button', { name: 'Retry submission' })).toBeDisabled();
    expect(transport.submit).not.toHaveBeenCalled();
  });
});
