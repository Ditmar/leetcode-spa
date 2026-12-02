import { EXPLORE_LEVELS } from '../../types';
import { apiClient, isApiError } from '../api/apiClient';

import type {
  ApiError,
  ExploreLevel,
  ExploreTopic,
  FiltersMetadata,
  RequestConfig,
  TopicDetail,
  TopicDifficulty,
  TopicFilters,
  TopicProgress,
  UUID,
} from '../../types';

const EXPLORE_BASE_PATH = '/explore';

function createBadRequestError(message: string, details?: unknown): ApiError {
  return {
    status: 400,
    code: 'BAD_REQUEST',
    message,
    details,
  };
}

function buildTopicQuery(filters?: TopicFilters): string {
  validateTopicFilters(filters);

  const searchParams = new URLSearchParams();

  if (filters?.category) {
    searchParams.set('category', filters.category);
  }

  if (filters?.difficulty) {
    searchParams.set('difficulty', filters.difficulty);
  }

  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

function validateTopicFilters(filters?: TopicFilters): void {
  if (!filters) return;

  if (filters.category !== undefined && typeof filters.category !== 'string') {
    throw createBadRequestError('Topic category filter must be a string', filters.category);
  }

  if (
    filters.difficulty !== undefined &&
    !EXPLORE_LEVELS.includes(filters.difficulty as ExploreLevel)
  ) {
    throw createBadRequestError(
      'Topic difficulty filter must be beginner, intermediate, or advanced',
      filters.difficulty
    );
  }
}

function sortFiltersMetadata(metadata: FiltersMetadata): FiltersMetadata {
  return {
    categories: [...metadata.categories].sort((a, b) => a.localeCompare(b)),
    difficulties: [...metadata.difficulties].sort((a, b) => a.localeCompare(b)),
  };
}

/** `config`: server-side only, e.g. `getServerAuthConfig(Astro.cookies)` (SPA-003). */
export async function getTopics(
  filters?: TopicFilters,
  config?: RequestConfig
): Promise<ExploreTopic[]> {
  const response = await apiClient.get<ExploreTopic[]>(
    `${EXPLORE_BASE_PATH}/topics${buildTopicQuery(filters)}`,
    config
  );

  return response.data;
}

/** `config`: server-side only, e.g. `getServerAuthConfig(Astro.cookies)` (SPA-003). */
export async function getTopicById(id: UUID, config?: RequestConfig): Promise<TopicDetail> {
  const response = await apiClient.get<TopicDetail>(
    `${EXPLORE_BASE_PATH}/topics/${encodeURIComponent(id)}`,
    config
  );

  return response.data;
}

/** `config`: server-side only, e.g. `getServerAuthConfig(Astro.cookies)` (SPA-003). */
export async function getFiltersMetadata(config?: RequestConfig): Promise<FiltersMetadata> {
  const response = await apiClient.get<FiltersMetadata>(`${EXPLORE_BASE_PATH}/metadata`, config);

  return sortFiltersMetadata(response.data);
}

export async function updateProgress(
  topicId: UUID,
  problemId: UUID,
  completed: boolean
): Promise<TopicProgress> {
  try {
    const response = await apiClient.patch<TopicProgress>(
      `${EXPLORE_BASE_PATH}/topics/${encodeURIComponent(topicId)}/problems/${encodeURIComponent(problemId)}`,
      { completed }
    );

    return response.data;
  } catch (error) {
    if (isApiError(error)) {
      throw error;
    }

    const updateError: ApiError = {
      status: 500,
      code: 'UPDATE_PROGRESS_FAILED',
      message: 'Failed to update topic progress',
      details: error,
    };

    throw updateError;
  }
}

export const exploreService = {
  getTopics,
  getTopicById,
  getFiltersMetadata,
  updateProgress,
};

export type {
  ExploreLevel,
  ExploreTopic,
  FiltersMetadata,
  TopicDetail,
  TopicDifficulty,
  TopicFilters,
  TopicProblem,
  TopicProblemDifficulty,
  TopicProgress,
} from './exploreService.types';
