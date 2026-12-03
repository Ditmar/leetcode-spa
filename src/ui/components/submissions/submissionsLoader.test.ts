import { beforeEach, describe, expect, it, vi } from 'vitest';

import { submissionsService } from '../../../services/submissions/submissionsService';
import { ExecutionStatus } from '../../../services/submissions/submissionsService.constants';

import { loadSubmissionDetailPage, loadSubmissionsHistoryPage } from './submissionsLoader';

import type {
  Submission,
  SubmissionFilters,
  SubmissionListResponse,
} from '../../../services/submissions/submissionsService.types';

vi.mock('../../../services/submissions/submissionsService', () => ({
  submissionsService: {
    getHistory: vi.fn(),
    getById: vi.fn(),
  },
}));

const sampleSubmission: Submission = {
  id: 'sub-1',
  problemId: 10,
  language: 'typescript' as unknown as 'javascript',
  code: 'console.log(1);',
  status: ExecutionStatus.ACCEPTED,
  runtime: 42,
  memory: 14500,
  testResults: [{ input: '1', expectedOutput: '1', actualOutput: '1', passed: true }],
  submittedAt: '2026-12-03T10:00:00.000Z',
  totalTests: 3,
  passedTests: 3,
};

const sampleListResponse: SubmissionListResponse = {
  items: [sampleSubmission],
  page: 1,
  limit: 15,
  total: 1,
  totalPages: 1,
};

describe('submissionsLoader', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns unauthenticated without calling API when authConfig is missing', async () => {
    const filters: SubmissionFilters = { page: 1, limit: 15 };
    expect(await loadSubmissionsHistoryPage(filters)).toEqual({
      kind: 'unauthenticated',
      status: 200,
      filters,
    });
    expect(await loadSubmissionDetailPage('sub-1')).toEqual({
      kind: 'unauthenticated',
      status: 200,
    });
    expect(submissionsService.getHistory).not.toHaveBeenCalled();
    expect(submissionsService.getById).not.toHaveBeenCalled();
  });

  it('loads filtered submission history with SSR authConfig and maps 401/503', async () => {
    const auth = { headers: { Authorization: 'Bearer tok' } };
    const filters: SubmissionFilters = { page: 2, limit: 15, status: ExecutionStatus.ACCEPTED };

    vi.mocked(submissionsService.getHistory).mockResolvedValueOnce(sampleListResponse);
    expect(await loadSubmissionsHistoryPage(filters, auth)).toEqual({
      kind: 'ok',
      status: 200,
      response: sampleListResponse,
      filters,
    });
    expect(submissionsService.getHistory).toHaveBeenCalledWith(filters, auth);

    vi.mocked(submissionsService.getHistory).mockRejectedValueOnce({ status: 401 });
    expect(await loadSubmissionsHistoryPage(filters, auth)).toEqual({
      kind: 'unauthenticated',
      status: 200,
      filters,
    });

    vi.mocked(submissionsService.getHistory).mockRejectedValueOnce({ status: 500 });
    expect(await loadSubmissionsHistoryPage(filters, auth)).toEqual({
      kind: 'error',
      status: 503,
      filters,
    });
  });

  it('returns 404 for empty or unknown submission detail ID and 200 when found', async () => {
    const auth = { headers: { Authorization: 'Bearer tok' } };

    expect(await loadSubmissionDetailPage('   ', auth)).toEqual({
      kind: 'not-found',
      status: 404,
    });

    vi.mocked(submissionsService.getById).mockRejectedValueOnce({ status: 404 });
    expect(await loadSubmissionDetailPage('missing', auth)).toEqual({
      kind: 'not-found',
      status: 404,
    });

    vi.mocked(submissionsService.getById).mockResolvedValueOnce(sampleSubmission);
    expect(await loadSubmissionDetailPage('sub-1', auth)).toEqual({
      kind: 'ok',
      status: 200,
      submission: sampleSubmission,
    });
  });
});
