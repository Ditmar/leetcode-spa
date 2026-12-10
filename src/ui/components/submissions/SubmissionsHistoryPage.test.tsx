import '@testing-library/jest-dom/vitest';

import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AUTH_SIGN_OUT_EVENT } from '../../../services/auth/authService.constants';
import { problemsService } from '../../../services/problems/problemsService';
import { submissionsService } from '../../../services/submissions/submissionsService';
import { ExecutionStatus } from '../../../services/submissions/submissionsService.constants';
import { SubmissionServiceError } from '../../../services/submissions/submissionsService.errors';

import { loadSubmissionDraft } from './submissionDraftBridge';
import { SubmissionsHistoryView } from './SubmissionsHistoryPage';

import type { Submission } from '../../../services/submissions/submissionsService.types';

vi.mock('../../../services/submissions/submissionsService', () => ({
  submissionsService: {
    getHistory: vi.fn(),
    getById: vi.fn(),
  },
}));

vi.mock('../../../services/problems/problemsService', () => ({
  problemsService: {
    getProblems: vi.fn(),
  },
}));

const UUID_PROBLEM_1 = '550e8400-e29b-41d4-a716-446655440001';
const UUID_PROBLEM_2 = 'a1b2c3d4-e5f6-4a7b-8c9d-0123456789ab';

const sampleSubmissions: Submission[] = [
  {
    id: 'sub-1',
    problemId: UUID_PROBLEM_1,
    language: 'javascript',
    code: 'function twoSum(nums, target) { return [0, 1]; }',
    status: ExecutionStatus.ACCEPTED,
    runtime: 12,
    memory: 1536,
    submittedAt: '2026-06-20T15:00:00.000Z',
    totalTests: 5,
    passedTests: 5,
    testResults: [],
  },
  {
    id: 'sub-2',
    problemId: UUID_PROBLEM_2,
    language: 'python',
    code: 'def add_two_numbers():\n    return 0',
    status: ExecutionStatus.WRONG_ANSWER,
    runtime: 35,
    memory: 2048,
    submittedAt: '2026-06-21T16:30:00.000Z',
    totalTests: 10,
    passedTests: 7,
    testResults: [],
  },
];

describe('SubmissionsHistoryView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    window.history.replaceState({}, '', '/submissions');

    vi.mocked(problemsService.getProblems).mockResolvedValue({
      data: [
        {
          id: UUID_PROBLEM_1 as unknown as number,
          title: 'Two Sum',
          difficulty: 'Easy',
          tags: ['Array'],
        },
        {
          id: UUID_PROBLEM_2 as unknown as number,
          title: 'Add Two Numbers',
          difficulty: 'Medium',
          tags: ['Linked List'],
        },
      ],
      meta: { page: 1, pageSize: 100, total: 2, totalPages: 1 },
    });

    vi.mocked(submissionsService.getHistory).mockResolvedValue({
      items: sampleSubmissions,
      page: 1,
      limit: 10,
      total: 2,
      totalPages: 1,
    });
  });

  it('loads and displays user submissions with problem titles and local time elements', async () => {
    render(<SubmissionsHistoryView />);

    expect(await screen.findByTestId('submission-row-sub-1')).toBeInTheDocument();
    expect(screen.getByTestId('submission-row-sub-2')).toBeInTheDocument();
    expect(screen.getByText(`#${UUID_PROBLEM_1}. Two Sum`)).toBeInTheDocument();
    expect(screen.getByText(`#${UUID_PROBLEM_2}. Add Two Numbers`)).toBeInTheDocument();
    expect(screen.getByTestId('submissions-count')).toHaveTextContent(
      'Showing 1–2 of 2 submissions'
    );

    const timeElements = document.querySelectorAll('time');
    expect(timeElements.length).toBeGreaterThanOrEqual(2);
    expect(timeElements[0]).toHaveAttribute('datetime', '2026-06-20T15:00:00.000Z');
  });

  it('reads initial UUID filters from the URL and passes them to submissionsService.getHistory', async () => {
    window.history.replaceState(
      {},
      '',
      `/submissions?problemId=${UUID_PROBLEM_2}&language=python&status=wrong_answer&page=2&limit=20`
    );

    render(<SubmissionsHistoryView />);

    await waitFor(() =>
      expect(submissionsService.getHistory).toHaveBeenCalledWith(
        {
          problemId: UUID_PROBLEM_2,
          language: 'python',
          status: ExecutionStatus.WRONG_ANSWER,
          page: 2,
          limit: 20,
        },
        expect.any(AbortSignal)
      )
    );
  });

  it('updates URL query parameters when changing language, status, and UUID problem filters', async () => {
    const actor = userEvent.setup();
    render(<SubmissionsHistoryView />);

    await screen.findByTestId('submission-row-sub-1');

    // Select Language = Python
    const languageSelect = within(screen.getByTestId('filter-language-select')).getByRole(
      'combobox'
    );
    await actor.click(languageSelect);
    await actor.click(await screen.findByRole('option', { name: 'Python' }));

    expect(window.location.search).toBe('?language=python');

    // Select Status = Accepted
    const statusSelect = within(screen.getByTestId('filter-status-select')).getByRole('combobox');
    await actor.click(statusSelect);
    await actor.click(await screen.findByRole('option', { name: 'Accepted' }));

    expect(window.location.search).toBe('?language=python&status=accepted');

    // Select Problem with digit-leading UUID
    const problemSelect = within(screen.getByTestId('filter-problem-select')).getByRole('combobox');
    await actor.click(problemSelect);
    await actor.click(await screen.findByRole('option', { name: `#${UUID_PROBLEM_1}. Two Sum` }));

    expect(window.location.search).toBe(
      `?problemId=${UUID_PROBLEM_1}&language=python&status=accepted`
    );

    await waitFor(() =>
      expect(submissionsService.getHistory).toHaveBeenLastCalledWith(
        {
          problemId: UUID_PROBLEM_1,
          language: 'python',
          status: ExecutionStatus.ACCEPTED,
          page: 1,
          limit: 10,
        },
        expect.any(AbortSignal)
      )
    );

    // Select Problem with letter-leading UUID
    await actor.click(problemSelect);
    await actor.click(
      await screen.findByRole('option', { name: `#${UUID_PROBLEM_2}. Add Two Numbers` })
    );

    expect(window.location.search).toBe(
      `?problemId=${UUID_PROBLEM_2}&language=python&status=accepted`
    );

    // Clear filters resets URL
    await actor.click(screen.getByTestId('clear-filters-button'));
    expect(window.location.search).toBe('');
  });

  it('opens detail dialog via getById and supports Open in editor', async () => {
    const actor = userEvent.setup();
    const navigate = vi.fn();
    vi.mocked(submissionsService.getById).mockResolvedValue(sampleSubmissions[0]);

    render(<SubmissionsHistoryView navigate={navigate} />);

    await actor.click(await screen.findByTestId('inspect-submission-sub-1'));

    expect(await screen.findByTestId('submission-detail-dialog')).toBeInTheDocument();
    await waitFor(() => expect(submissionsService.getById).toHaveBeenCalledWith('sub-1'));
    expect(screen.getByTestId('readonly-code-editor')).toHaveTextContent(
      'function twoSum(nums, target)'
    );

    await actor.click(screen.getByTestId('open-in-editor-button'));
    expect(loadSubmissionDraft(UUID_PROBLEM_1, 'javascript')).toBe(sampleSubmissions[0].code);
    expect(navigate).toHaveBeenCalledWith(
      `/problems/${UUID_PROBLEM_1}?submissionId=sub-1&language=javascript`
    );
  });

  it('clears submissions and shows sign-in required when session ends or 401 is returned', async () => {
    vi.mocked(submissionsService.getHistory).mockRejectedValueOnce(
      new SubmissionServiceError(401, 'UNAUTHORIZED', 'Unauthorized')
    );

    render(<SubmissionsHistoryView />);

    expect(await screen.findByTestId('submissions-auth-required')).toBeInTheDocument();
  });

  it('clears loaded submissions on AUTH_SIGN_OUT_EVENT', async () => {
    render(<SubmissionsHistoryView />);

    expect(await screen.findByTestId('submission-row-sub-1')).toBeInTheDocument();

    act(() => {
      window.dispatchEvent(new CustomEvent(AUTH_SIGN_OUT_EVENT));
    });

    expect(screen.getByTestId('submissions-auth-required')).toBeInTheDocument();
    expect(screen.queryByTestId('submission-row-sub-1')).not.toBeInTheDocument();
  });
});
