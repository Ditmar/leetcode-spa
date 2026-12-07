import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { testStartService } from '../../../services/tests/testStartService';

import { CompanyTestStartContent } from './CompanyTestStart';

vi.mock('../../../services/tests/testStartService', () => ({
  testStartService: { inspect: vi.fn(), begin: vi.fn() },
}));
describe('test start confirmation', () => {
  beforeEach(() => vi.resetAllMocks());
  it('offers a session-bound resume link and never starts on mount', async () => {
    vi.mocked(testStartService.inspect).mockResolvedValue({ sessionId: 'session' });
    render(<CompanyTestStartContent testId="test" duration={20} />);
    expect(await screen.findByRole('link', { name: 'Resume test' })).toHaveAttribute(
      'href',
      '/tests/test/attempt?sessionId=session'
    );
    expect(testStartService.begin).not.toHaveBeenCalled();
  });
  it('keeps new sessions disabled until the real API acceptance gate is enabled', async () => {
    vi.mocked(testStartService.inspect).mockResolvedValue(null);
    render(<CompanyTestStartContent testId="test" duration={20} />);
    await screen.findByText(/Starting a new test is temporarily unavailable/);
    expect(screen.queryByRole('button', { name: 'Start test' })).not.toBeInTheDocument();
    expect(testStartService.begin).not.toHaveBeenCalled();
  });
  it('requires confirmation, suppresses double clicks and navigates with the acknowledged session', async () => {
    vi.mocked(testStartService.inspect).mockResolvedValue(null);
    let resolve!: (id: string) => void;
    vi.mocked(testStartService.begin).mockImplementation(
      () =>
        new Promise((done) => {
          resolve = done;
        })
    );
    const navigate = vi.fn();
    render(<CompanyTestStartContent testId="test" duration={20} allowStart navigate={navigate} />);
    await userEvent.click(await screen.findByRole('button', { name: 'Start test' }));
    expect(testStartService.begin).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toHaveTextContent('20 minutes');
    const confirm = screen.getByRole('button', { name: 'Confirm start' });
    fireEvent.click(confirm);
    fireEvent.click(confirm);
    expect(testStartService.begin).toHaveBeenCalledOnce();
    resolve('session');
    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith('/tests/test/attempt?sessionId=session')
    );
  });
  it('blocks starting when session inspection fails and allows a read-only retry', async () => {
    vi.mocked(testStartService.inspect)
      .mockRejectedValueOnce({ status: 503 })
      .mockResolvedValueOnce(null);
    render(<CompanyTestStartContent testId="test" duration={20} allowStart />);
    await userEvent.click(await screen.findByRole('button', { name: 'Retry session check' }));
    await screen.findByRole('button', { name: 'Start test' });
    expect(testStartService.begin).not.toHaveBeenCalled();
  });
});
