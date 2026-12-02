import { beforeEach, describe, expect, it, vi } from 'vitest';

import { contestsService } from '../../../services/contests/contestsService';
import { problemsService } from '../../../services/problems/problemsService';

import {
  CONTESTS_PAGE_SIZE,
  loadContestDetailPage,
  loadContestListPage,
  loadContestProblemPage,
} from './contestLoader';

import type {
  ContestDetail,
  ContestListResponse,
  LeaderboardResponse,
} from '../../../services/contests/contestsService.types';
import type { ProblemDetail } from '../../../services/problems/problemsService.types';

vi.mock('../../../services/contests/contestsService', () => ({
  contestsService: {
    getContests: vi.fn(),
    getContestById: vi.fn(),
    getLeaderboard: vi.fn(),
  },
}));

vi.mock('../../../services/problems/problemsService', () => ({
  problemsService: {
    getProblemById: vi.fn(),
  },
}));

const sampleContestDetail: ContestDetail = {
  id: 10,
  title: 'Weekly Contest 10',
  description: 'Timed coding round.',
  status: 'active',
  startTime: '2026-12-02T16:00:00.000Z',
  endTime: '2026-12-02T18:00:00.000Z',
  participantsCount: 120,
  isRegistered: true,
  userRank: 12,
  problems: [{ id: 101, title: 'Two Sum', difficulty: 'easy', score: 100 }],
};

const sampleListResponse: ContestListResponse = {
  contests: [sampleContestDetail],
  meta: { totalCount: 1, pageCount: 1, currentPage: 1, perPage: 10 },
};

const sampleLeaderboard: LeaderboardResponse = {
  entries: [{ rank: 1, userId: 'u1', username: 'alice', score: 300 }],
  meta: { totalCount: 1, pageCount: 1, currentPage: 1, perPage: 20 },
};

const sampleProblem: ProblemDetail = {
  id: 101,
  title: 'Two Sum',
  difficulty: 'Easy',
  acceptance: 52.3,
  description: 'Find two indices.',
  examples: [],
  constraints: [],
  tags: ['Array'],
  starterCode: 'function twoSum() {}',
};

describe('contestLoader', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads paginated contests for the requested status filter', async () => {
    vi.mocked(contestsService.getContests).mockResolvedValueOnce(sampleListResponse);
    const auth = { headers: { Authorization: 'Bearer tok' } };

    const result = await loadContestListPage('upcoming', 2, auth);

    expect(result).toEqual({
      kind: 'ok',
      status: 200,
      response: sampleListResponse,
      statusFilter: 'upcoming',
      page: 2,
    });
    expect(contestsService.getContests).toHaveBeenCalledWith(
      { status: 'upcoming', page: 2, pageSize: CONTESTS_PAGE_SIZE },
      { config: auth }
    );
  });

  it('returns 503 when loading contests list fails', async () => {
    vi.mocked(contestsService.getContests).mockRejectedValueOnce(new Error('network down'));

    expect(await loadContestListPage()).toEqual({ kind: 'error', status: 503 });
  });

  it('returns 404 for invalid contest ID without calling API', async () => {
    expect(await loadContestDetailPage('abc')).toEqual({ kind: 'not-found', status: 404 });
    expect(await loadContestDetailPage('-1')).toEqual({ kind: 'not-found', status: 404 });
    expect(contestsService.getContestById).not.toHaveBeenCalled();
  });

  it('returns 404 on missing contest and 503 on backend failure', async () => {
    vi.mocked(contestsService.getContestById).mockRejectedValueOnce({
      status: 404,
      code: 'NOT_FOUND',
      message: 'Contest not found',
    });
    vi.mocked(contestsService.getLeaderboard).mockResolvedValueOnce(sampleLeaderboard);
    expect(await loadContestDetailPage('999')).toEqual({ kind: 'not-found', status: 404 });

    vi.mocked(contestsService.getContestById).mockRejectedValueOnce({
      status: 500,
      code: 'SERVER_ERROR',
      message: 'Failed',
    });
    vi.mocked(contestsService.getLeaderboard).mockResolvedValueOnce(sampleLeaderboard);
    expect(await loadContestDetailPage('10')).toEqual({ kind: 'error', status: 503 });
  });

  it('degrades gracefully when leaderboard fails while contest detail succeeds', async () => {
    vi.mocked(contestsService.getContestById).mockResolvedValueOnce(sampleContestDetail);
    vi.mocked(contestsService.getLeaderboard).mockRejectedValueOnce(new Error('timeout'));

    const result = await loadContestDetailPage('10', 1);

    expect(result).toEqual({
      kind: 'ok',
      status: 200,
      contest: sampleContestDetail,
      leaderboard: null,
      leaderboardError: true,
    });
  });

  it('locks problem access when contest is upcoming', async () => {
    vi.mocked(contestsService.getContestById).mockResolvedValueOnce({
      ...sampleContestDetail,
      status: 'upcoming',
      problems: [],
    });

    const result = await loadContestProblemPage('10', '101');

    expect(result.kind).toBe('locked');
    expect(problemsService.getProblemById).not.toHaveBeenCalled();
  });

  it('returns 404 when problem is not part of the contest and loads problem when valid', async () => {
    vi.mocked(contestsService.getContestById).mockResolvedValueOnce(sampleContestDetail);
    expect(await loadContestProblemPage('10', '999')).toEqual({ kind: 'not-found', status: 404 });
    expect(problemsService.getProblemById).not.toHaveBeenCalled();

    vi.mocked(contestsService.getContestById).mockResolvedValueOnce(sampleContestDetail);
    vi.mocked(problemsService.getProblemById).mockResolvedValueOnce(sampleProblem);
    const okResult = await loadContestProblemPage('10', '101');

    expect(okResult).toEqual({
      kind: 'ok',
      status: 200,
      contest: sampleContestDetail,
      problem: sampleProblem,
    });
  });
});
