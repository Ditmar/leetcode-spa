import { beforeEach, describe, expect, it, vi } from 'vitest';

import { exploreService } from '../../../services/explore/exploreService';

import { loadExploreListPage, loadExploreTopicPage } from './exploreLoader';

import type {
  ExploreTopic,
  FiltersMetadata,
  TopicDetail,
} from '../../../services/explore/exploreService.types';

vi.mock('../../../services/explore/exploreService', () => ({
  exploreService: {
    getTopics: vi.fn(),
    getTopicById: vi.fn(),
    getFiltersMetadata: vi.fn(),
  },
}));

const sampleTopic: ExploreTopic = {
  id: 1,
  title: 'Arrays & Hashing',
  description: 'Core array patterns.',
  category: 'Data Structures',
  difficulty: 'Beginner',
  icon: 'array',
  totalProblems: 5,
  progress: 40,
};

const sampleMetadata: FiltersMetadata = {
  categories: ['Data Structures', 'Graphs'],
  difficulties: ['Advanced', 'Beginner', 'Intermediate'],
};

const sampleTopicDetail: TopicDetail = {
  ...sampleTopic,
  problems: [
    { id: 101, title: 'Two Sum', difficulty: 'Beginner', completed: true },
    { id: 102, title: 'Valid Anagram', difficulty: 'Beginner', completed: false },
  ],
};

describe('exploreLoader', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads topics and metadata with optional SSR authConfig', async () => {
    vi.mocked(exploreService.getTopics).mockResolvedValueOnce([sampleTopic]);
    vi.mocked(exploreService.getFiltersMetadata).mockResolvedValueOnce(sampleMetadata);

    const auth = { headers: { Authorization: 'Bearer token' } };
    const result = await loadExploreListPage({ category: 'Data Structures' }, auth);

    expect(result).toEqual({
      kind: 'ok',
      status: 200,
      topics: [sampleTopic],
      metadata: sampleMetadata,
      metadataError: false,
      filters: { category: 'Data Structures' },
    });
    expect(exploreService.getTopics).toHaveBeenCalledWith({ category: 'Data Structures' }, auth);
    expect(exploreService.getFiltersMetadata).toHaveBeenCalledWith(auth);
  });

  it('derives fallback filter metadata when metadata request fails', async () => {
    vi.mocked(exploreService.getTopics).mockResolvedValueOnce([sampleTopic]);
    vi.mocked(exploreService.getFiltersMetadata).mockRejectedValueOnce(new Error('timeout'));

    const result = await loadExploreListPage();

    expect(result.kind).toBe('ok');
    if (result.kind === 'ok') {
      expect(result.metadataError).toBe(true);
      expect(result.metadata.categories).toEqual(['Data Structures']);
      expect(result.metadata.difficulties).toEqual(['Beginner', 'Intermediate', 'Advanced']);
    }
  });

  it('returns 503 when getTopics fails', async () => {
    vi.mocked(exploreService.getTopics).mockRejectedValueOnce({ status: 500 });
    vi.mocked(exploreService.getFiltersMetadata).mockResolvedValueOnce(sampleMetadata);

    const result = await loadExploreListPage();

    expect(result).toEqual({ kind: 'error', status: 503 });
  });

  it('returns 404 for invalid topic IDs without calling API', async () => {
    expect(await loadExploreTopicPage(undefined)).toEqual({ kind: 'not-found', status: 404 });
    expect(await loadExploreTopicPage('abc')).toEqual({ kind: 'not-found', status: 404 });
    expect(await loadExploreTopicPage('0')).toEqual({ kind: 'not-found', status: 404 });
    expect(exploreService.getTopicById).not.toHaveBeenCalled();
  });

  it('returns 404 when topic API responds with 404 and 503 on other errors', async () => {
    vi.mocked(exploreService.getTopicById).mockRejectedValueOnce({
      status: 404,
      code: 'NOT_FOUND',
      message: 'Topic not found',
    });
    expect(await loadExploreTopicPage('999')).toEqual({ kind: 'not-found', status: 404 });

    vi.mocked(exploreService.getTopicById).mockRejectedValueOnce({
      status: 500,
      code: 'INTERNAL_ERROR',
      message: 'Down',
    });
    expect(await loadExploreTopicPage('1')).toEqual({ kind: 'error', status: 503 });
  });

  it('returns topic detail when found', async () => {
    vi.mocked(exploreService.getTopicById).mockResolvedValueOnce(sampleTopicDetail);
    const auth = { headers: { Authorization: 'Bearer token' } };

    const result = await loadExploreTopicPage('1', auth);

    expect(result).toEqual({ kind: 'ok', status: 200, topic: sampleTopicDetail });
    expect(exploreService.getTopicById).toHaveBeenCalledWith(1, auth);
  });
});
