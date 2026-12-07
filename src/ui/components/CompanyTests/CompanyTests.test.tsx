import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { testsService } from '../../../services/tests/testsService';

import CompanyTests from './CompanyTests';

vi.mock('../../../services/tests/testsService', () => ({ testsService: { list: vi.fn() } }));
const pagination = { page: 1, limit: 10, total: 0, totalPages: 0 };

describe('company test catalog', () => {
  it('filters by a company outside the loaded page, preserves the option and resets pagination', async () => {
    const companyId = '22222222-2222-4222-8222-222222222222';
    const test = {
      id: '11111111-1111-4111-8111-111111111111',
      name: 'Arrays',
      description: 'Practice',
      difficulty: 'EASY' as const,
      duration: 20,
      totalQuestions: 2,
      company: null,
    };
    vi.mocked(testsService.list).mockResolvedValue({
      data: [test],
      companies: [{ id: companyId, name: 'Acme' }],
      pagination: { page: 1, limit: 10, total: 20, totalPages: 2 },
    });
    render(<CompanyTests />);
    await screen.findByRole('link', { name: 'Arrays' });
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await waitFor(() =>
      expect(testsService.list).toHaveBeenLastCalledWith({ page: 2 }, expect.anything())
    );
    await userEvent.click(screen.getByRole('combobox', { name: 'Company' }));
    await userEvent.click(screen.getByRole('option', { name: 'Acme' }));
    await userEvent.click(screen.getByRole('button', { name: /^Search$/ }));
    await waitFor(() =>
      expect(testsService.list).toHaveBeenLastCalledWith(
        { search: '', companyId, page: 1 },
        expect.anything()
      )
    );
  });
  beforeEach(() => vi.clearAllMocks());
  it('shows an empty state, not fake tests', async () => {
    vi.mocked(testsService.list).mockResolvedValue({ data: [], companies: [], pagination });
    render(<CompanyTests />);
    expect(await screen.findByText('No tests match your filters.')).toBeInTheDocument();
  });
  it('offers retry after a service failure', async () => {
    vi.mocked(testsService.list)
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue({ data: [], companies: [], pagination });
    render(<CompanyTests />);
    await userEvent.click(await screen.findByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('No tests match your filters.')).toBeInTheDocument();
  });
  it('resets the page when searching and aborts outstanding work on unmount', async () => {
    vi.mocked(testsService.list).mockResolvedValue({ data: [], companies: [], pagination });
    const { unmount } = render(<CompanyTests />);
    await screen.findByText('No tests match your filters.');
    await userEvent.type(screen.getByRole('textbox', { name: 'Search tests' }), 'Arrays');
    await userEvent.click(screen.getByRole('button', { name: /^Search$/ }));
    await waitFor(() =>
      expect(testsService.list).toHaveBeenLastCalledWith(
        { search: 'Arrays', page: 1 },
        expect.anything()
      )
    );
    const signal = vi.mocked(testsService.list).mock.calls.at(-1)?.[1]?.signal;
    unmount();
    expect(signal?.aborted).toBe(true);
  });
});
