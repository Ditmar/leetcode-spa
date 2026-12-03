import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { testsService } from '../../../services/tests/testsService';

import CompanyTests from './CompanyTests';

vi.mock('../../../services/tests/testsService', () => ({ testsService: { list: vi.fn() } }));
const pagination = { page: 1, limit: 10, total: 0, totalPages: 0 };

describe('company test catalog', () => {
  beforeEach(() => vi.clearAllMocks());
  it('shows an empty state, not fake tests', async () => {
    vi.mocked(testsService.list).mockResolvedValue({ data: [], pagination });
    render(<CompanyTests />);
    expect(await screen.findByText('No tests match your filters.')).toBeInTheDocument();
  });
  it('offers retry after a service failure', async () => {
    vi.mocked(testsService.list)
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue({ data: [], pagination });
    render(<CompanyTests />);
    await userEvent.click(await screen.findByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('No tests match your filters.')).toBeInTheDocument();
  });
  it('resets the page when searching and aborts outstanding work on unmount', async () => {
    vi.mocked(testsService.list).mockResolvedValue({ data: [], pagination });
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
