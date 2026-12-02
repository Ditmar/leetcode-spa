import { afterEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '../api/apiClient';

import { exploreService, updateProgress } from './exploreService';

import type {
  ExploreTopic,
  FiltersMetadata,
  TopicDetail,
  TopicFilters,
  TopicProgress,
} from '../../types';

const TOPIC_UUID = '750e8400-e29b-41d4-a716-446655440001';
const PROBLEM_UUID = '550e8400-e29b-41d4-a716-446655440101';

function mockFetchOk<T>(data: T) {
  return vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ data }),
  });
}

function mockFetchError(status: number, statusText: string, body?: Record<string, unknown>) {
  return vi.fn().mockResolvedValue({
    ok: false,
    status,
    statusText,
    json: async () =>
      body ?? { code: statusText.toUpperCase().replace(/ /g, '_'), message: statusText },
  });
}

const topic: ExploreTopic = {
  id: TOPIC_UUID,
  slug: 'arrays',
  title: 'Arrays',
  description: 'Practice array fundamentals',
  category: 'Data Structures',
  difficulty: 'beginner',
  icon: 'array',
  totalProblems: 4,
  progress: 0,
};

const topicDetail: TopicDetail = {
  ...topic,
  progress: 1,
  problems: [
    {
      id: PROBLEM_UUID,
      slug: 'two-sum',
      number: 1,
      title: 'Two Sum',
      difficulty: 'easy',
      completed: true,
    },
  ],
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('exploreService.getTopics', () => {
  it('returns topics without category and unauthenticated progress defaults to 0', async () => {
    const fetchMock = mockFetchOk<ExploreTopic[]>([topic]);
    vi.stubGlobal('fetch', fetchMock);

    const result = await exploreService.getTopics();

    expect(result).toEqual([topic]);
    expect(result[0].progress).toBe(0);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/explore/topics');
    expect(init.method).toBe('GET');
  });

  it('sends optional filters as lowercase query parameters', async () => {
    const fetchMock = mockFetchOk<ExploreTopic[]>([topic]);
    vi.stubGlobal('fetch', fetchMock);

    await exploreService.getTopics({ category: 'Data Structures', difficulty: 'beginner' });

    const [url] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/explore/topics?category=Data+Structures&difficulty=beginner');
  });

  it('forwards optional RequestConfig headers for SSR progress lookup', async () => {
    const fetchMock = mockFetchOk<ExploreTopic[]>([topic]);
    vi.stubGlobal('fetch', fetchMock);

    await exploreService.getTopics(undefined, { headers: { Authorization: 'Bearer token-123' } });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/explore/topics');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer token-123');
  });

  it('throws BAD_REQUEST before calling the API when category has an invalid type', async () => {
    const fetchMock = mockFetchOk<ExploreTopic[]>([topic]);
    vi.stubGlobal('fetch', fetchMock);

    const invalidFilters = { category: 123 } as unknown as TopicFilters;

    await expect(exploreService.getTopics(invalidFilters)).rejects.toMatchObject({
      status: 400,
      code: 'BAD_REQUEST',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('throws BAD_REQUEST before calling the API when difficulty is not supported', async () => {
    const fetchMock = mockFetchOk<ExploreTopic[]>([topic]);
    vi.stubGlobal('fetch', fetchMock);

    const invalidFilters = { difficulty: 'expert' } as unknown as TopicFilters;

    await expect(exploreService.getTopics(invalidFilters)).rejects.toMatchObject({
      status: 400,
      code: 'BAD_REQUEST',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('exploreService.getTopicById', () => {
  it('forwards the server auth config and returns per-problem completed status', async () => {
    const fetchMock = mockFetchOk<TopicDetail>(topicDetail);
    vi.stubGlobal('fetch', fetchMock);

    const result = await exploreService.getTopicById(TOPIC_UUID, {
      headers: { Authorization: 'Bearer abc' },
    });

    expect(result.problems[0].completed).toBe(true);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`/api/explore/topics/${TOPIC_UUID}`);
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer abc');
    expect((init.headers as Record<string, string>).Cookie).toBeUndefined();
  });

  it('returns progress 0 without auth', async () => {
    const fetchMock = mockFetchOk<TopicDetail>({
      ...topicDetail,
      progress: 0,
      problems: topicDetail.problems.map((problem) => ({ ...problem, completed: false })),
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await exploreService.getTopicById(TOPIC_UUID);

    expect(result.progress).toBe(0);
    expect(result.problems[0].completed).toBe(false);
  });
});

describe('exploreService.getFiltersMetadata', () => {
  it('returns categories and difficulties sorted alphabetically', async () => {
    const metadata: FiltersMetadata = {
      categories: ['Trees', 'Arrays', 'Graphs'],
      difficulties: ['intermediate', 'advanced', 'beginner'],
    };
    vi.stubGlobal('fetch', mockFetchOk<FiltersMetadata>(metadata));

    const result = await exploreService.getFiltersMetadata();

    expect(result).toEqual({
      categories: ['Arrays', 'Graphs', 'Trees'],
      difficulties: ['advanced', 'beginner', 'intermediate'],
    });
  });

  it('forwards optional RequestConfig to metadata endpoint', async () => {
    const fetchMock = mockFetchOk<FiltersMetadata>({ categories: [], difficulties: [] });
    vi.stubGlobal('fetch', fetchMock);

    await exploreService.getFiltersMetadata({ headers: { Authorization: 'Bearer ssr' } });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/explore/metadata');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer ssr');
  });
});

describe('exploreService.updateProgress', () => {
  it('updates completion status using the explicit completed value', async () => {
    const progress: TopicProgress = {
      topicId: TOPIC_UUID,
      problemId: PROBLEM_UUID,
      completed: false,
      completedProblems: 0,
      progress: 0,
      totalProblems: 4,
    };
    const fetchMock = mockFetchOk<TopicProgress>(progress);
    vi.stubGlobal('fetch', fetchMock);

    const result = await updateProgress(TOPIC_UUID, PROBLEM_UUID, false);

    expect(result).toEqual(progress);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`/api/explore/topics/${TOPIC_UUID}/problems/${PROBLEM_UUID}`);
    expect(init.method).toBe('PATCH');
    expect(init.body).toBe(JSON.stringify({ completed: false }));
  });

  it('throws ApiError with code UNAUTHORIZED without a valid session', async () => {
    vi.stubGlobal(
      'fetch',
      mockFetchError(401, 'Unauthorized', {
        code: 'UNAUTHORIZED',
        message: 'Authentication required',
      })
    );

    await expect(updateProgress(TOPIC_UUID, PROBLEM_UUID, true)).rejects.toMatchObject({
      status: 401,
      code: 'UNAUTHORIZED',
    });
  });

  it('wraps unexpected update errors with meaningful feedback', async () => {
    vi.spyOn(apiClient, 'patch').mockRejectedValue('network unavailable');

    await expect(updateProgress(TOPIC_UUID, PROBLEM_UUID, true)).rejects.toMatchObject({
      status: 500,
      code: 'UPDATE_PROGRESS_FAILED',
      message: 'Failed to update topic progress',
    });
  });
});
