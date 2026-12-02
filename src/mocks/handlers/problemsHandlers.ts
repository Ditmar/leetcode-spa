import { http, HttpResponse } from 'msw';

import { MOCK_PROBLEM_DETAILS } from '../data';

import type { Problem } from '../../types';

function toProblemSummary(detail: (typeof MOCK_PROBLEM_DETAILS)[number]): Problem {
  return {
    id: detail.id,
    slug: detail.slug,
    number: detail.number,
    title: detail.title,
    difficulty: detail.difficulty,
    tags: detail.tags,
    acceptanceRate: detail.acceptanceRate,
    status: detail.status,
  };
}

export const problemsHandlers = [
  http.get('*/api/problems/tags', () => {
    const tags = [...new Set(MOCK_PROBLEM_DETAILS.flatMap((problem) => problem.tags))].sort(
      (a, b) => a.localeCompare(b)
    );
    return HttpResponse.json({ data: tags });
  }),

  http.get('*/api/problems/stats', () => {
    const total = MOCK_PROBLEM_DETAILS.length;
    const solved = MOCK_PROBLEM_DETAILS.filter((p) => p.status === 'solved').length;
    const attempted = MOCK_PROBLEM_DETAILS.filter((p) => p.status === 'attempted').length;

    return HttpResponse.json({
      data: {
        total,
        solved,
        attempted,
      },
    });
  }),

  http.get('*/api/problems', ({ request }) => {
    const url = new URL(request.url);
    const search = url.searchParams.get('search')?.trim().toLowerCase();
    const difficulty = url.searchParams.get('difficulty')?.trim().toLowerCase();
    const status = url.searchParams.get('status')?.trim().toLowerCase();
    const tag = url.searchParams.get('tag')?.trim().toLowerCase();
    const page = Math.max(1, Number(url.searchParams.get('page') ?? 1) || 1);
    const pageSize = Math.min(
      100,
      Math.max(1, Number(url.searchParams.get('pageSize') ?? 20) || 20)
    );

    const filtered = MOCK_PROBLEM_DETAILS.filter((problem) => {
      if (
        search &&
        !problem.title.toLowerCase().includes(search) &&
        !problem.slug.toLowerCase().includes(search)
      ) {
        return false;
      }
      if (difficulty && problem.difficulty !== difficulty) {
        return false;
      }
      if (status && problem.status !== status) {
        return false;
      }
      if (tag && !problem.tags.some((t) => t.toLowerCase() === tag)) {
        return false;
      }
      return true;
    }).map(toProblemSummary);

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const start = (page - 1) * pageSize;
    const paged = filtered.slice(start, start + pageSize);

    return HttpResponse.json({
      data: paged,
      meta: {
        page,
        pageSize,
        total,
        totalPages,
      },
    });
  }),

  http.get('*/api/problems/:id', ({ params }) => {
    const problem = MOCK_PROBLEM_DETAILS.find((item) => item.id === params.id);
    if (!problem) {
      return HttpResponse.json(
        { code: 'PROBLEM_NOT_FOUND', message: 'Problem not found' },
        { status: 404 }
      );
    }

    return HttpResponse.json({ data: problem });
  }),
];
