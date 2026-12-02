import { http, HttpResponse } from 'msw';

import { MOCK_EXPLORE_METADATA, MOCK_EXPLORE_TOPICS } from '../data';

import type { ExploreTopic } from '../../types';

const topicsStore = MOCK_EXPLORE_TOPICS.map((topic) => ({
  ...topic,
  problems: topic.problems.map((problem) => ({ ...problem })),
}));

function toTopicSummary(detail: (typeof topicsStore)[number]): ExploreTopic {
  return {
    id: detail.id,
    slug: detail.slug,
    title: detail.title,
    description: detail.description,
    category: detail.category,
    difficulty: detail.difficulty,
    icon: detail.icon,
    totalProblems: detail.totalProblems,
    progress: detail.progress,
  };
}

export const exploreHandlers = [
  http.get('*/api/explore/topics', ({ request }) => {
    const url = new URL(request.url);
    const category = url.searchParams.get('category')?.trim().toLowerCase();
    const difficulty = url.searchParams.get('difficulty')?.trim().toLowerCase();

    const filtered = topicsStore
      .filter((topic) => {
        if (category && topic.category.toLowerCase() !== category) return false;
        if (difficulty && topic.difficulty !== difficulty) return false;
        return true;
      })
      .map(toTopicSummary);

    return HttpResponse.json({ data: filtered });
  }),

  http.get('*/api/explore/topics/:id', ({ params }) => {
    const topic = topicsStore.find((item) => item.id === params.id);
    if (!topic) {
      return HttpResponse.json(
        { code: 'TOPIC_NOT_FOUND', message: 'Topic not found' },
        { status: 404 }
      );
    }

    return HttpResponse.json({ data: topic });
  }),

  http.get('*/api/explore/metadata', () => {
    return HttpResponse.json({ data: MOCK_EXPLORE_METADATA });
  }),

  http.patch('*/api/explore/topics/:topicId/problems/:problemId', async ({ params, request }) => {
    const topic = topicsStore.find((item) => item.id === params.topicId);
    if (!topic) {
      return HttpResponse.json(
        { code: 'TOPIC_NOT_FOUND', message: 'Topic not found' },
        { status: 404 }
      );
    }

    const problem = topic.problems.find((item) => item.id === params.problemId);
    if (!problem) {
      return HttpResponse.json(
        { code: 'PROBLEM_NOT_FOUND', message: 'Problem not found in topic' },
        { status: 404 }
      );
    }

    const body = (await request.json()) as { completed?: boolean };
    problem.completed = Boolean(body.completed);
    topic.progress = topic.problems.filter((item) => item.completed).length;

    return HttpResponse.json({
      data: {
        topicId: topic.id,
        progress: topic.progress,
        totalProblems: topic.totalProblems,
      },
    });
  }),
];
