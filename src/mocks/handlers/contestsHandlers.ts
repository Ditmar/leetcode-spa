import { http, HttpResponse } from 'msw';

import { MOCK_CONTESTS, MOCK_LEADERBOARD } from '../data';

import type { Contest } from '../../types';

const contestsStore = MOCK_CONTESTS.map((contest) => ({ ...contest }));

function toContestSummary(detail: (typeof contestsStore)[number]): Contest {
  return {
    id: detail.id,
    title: detail.title,
    description: detail.description,
    difficulty: detail.difficulty,
    status: detail.status,
    startTime: detail.startTime,
    endTime: detail.endTime,
    participantsCount: detail.participantsCount,
  };
}

export const contestsHandlers = [
  http.get('*/api/contests', ({ request }) => {
    const url = new URL(request.url);
    const status = url.searchParams.get('status')?.trim().toLowerCase();
    const page = Math.max(1, Number(url.searchParams.get('page') ?? 1) || 1);
    const pageSize = Math.min(
      100,
      Math.max(1, Number(url.searchParams.get('pageSize') ?? 20) || 20)
    );

    const filtered = contestsStore
      .filter((contest) => !status || contest.status === status)
      .map(toContestSummary);

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const start = (page - 1) * pageSize;

    return HttpResponse.json({
      data: filtered.slice(start, start + pageSize),
      meta: {
        page,
        pageSize,
        total,
        totalPages,
      },
    });
  }),

  http.get('*/api/contests/:id/leaderboard', ({ params, request }) => {
    const contest = contestsStore.find((item) => item.id === params.id);
    if (!contest) {
      return HttpResponse.json(
        { code: 'CONTEST_NOT_FOUND', message: 'Contest not found' },
        { status: 404 }
      );
    }

    const url = new URL(request.url);
    const page = Math.max(1, Number(url.searchParams.get('page') ?? 1) || 1);
    const pageSize = Math.min(
      100,
      Math.max(1, Number(url.searchParams.get('pageSize') ?? 20) || 20)
    );
    const total = MOCK_LEADERBOARD.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const start = (page - 1) * pageSize;

    return HttpResponse.json({
      data: MOCK_LEADERBOARD.slice(start, start + pageSize),
      meta: {
        page,
        pageSize,
        total,
        totalPages,
      },
    });
  }),

  http.post('*/api/contests/:id/register', ({ params }) => {
    const contest = contestsStore.find((item) => item.id === params.id);
    if (!contest) {
      return HttpResponse.json(
        { code: 'CONTEST_NOT_FOUND', message: 'Contest not found' },
        { status: 404 }
      );
    }

    if (!contest.isRegistered) {
      contest.isRegistered = true;
      contest.participantsCount = (contest.participantsCount ?? 0) + 1;
    }

    return HttpResponse.json({ data: null });
  }),

  http.delete('*/api/contests/:id/register', ({ params }) => {
    const contest = contestsStore.find((item) => item.id === params.id);
    if (!contest) {
      return HttpResponse.json(
        { code: 'CONTEST_NOT_FOUND', message: 'Contest not found' },
        { status: 404 }
      );
    }

    if (contest.isRegistered) {
      contest.isRegistered = false;
      contest.participantsCount = Math.max(0, (contest.participantsCount ?? 1) - 1);
    }

    return new HttpResponse(null, { status: 204 });
  }),

  http.get('*/api/contests/:id', ({ params }) => {
    const contest = contestsStore.find((item) => item.id === params.id);
    if (!contest) {
      return HttpResponse.json(
        { code: 'CONTEST_NOT_FOUND', message: 'Contest not found' },
        { status: 404 }
      );
    }

    return HttpResponse.json({ data: contest });
  }),
];
