import { isApiError } from '../../../services/api/apiClient';
import { exploreService } from '../../../services/explore/exploreService';

import { TOPIC_DIFFICULTY_ORDER } from './exploreUtils';

import type { RequestConfig } from '../../../services/api/apiClient.types';
import type {
  ExploreTopic,
  FiltersMetadata,
  TopicDetail,
  TopicFilters,
} from '../../../services/explore/exploreService.types';

export type ExploreListPageResult =
  | {
      kind: 'ok';
      status: 200;
      topics: ExploreTopic[];
      metadata: FiltersMetadata;
      metadataError: boolean;
      filters: TopicFilters;
    }
  | {
      kind: 'error';
      status: 503;
    };

export type ExploreTopicPageResult =
  | {
      kind: 'ok';
      status: 200;
      topic: TopicDetail;
    }
  | {
      kind: 'not-found';
      status: 404;
    }
  | {
      kind: 'error';
      status: 503;
    };

function deriveMetadataFromTopics(topics: ExploreTopic[]): FiltersMetadata {
  const categories = Array.from(new Set(topics.map((topic) => topic.category))).sort((a, b) =>
    a.localeCompare(b)
  );
  return {
    categories,
    difficulties: [...TOPIC_DIFFICULTY_ORDER],
  };
}

/**
 * Loads the `/explore` topics list and filter metadata during SSR.
 */
export async function loadExploreListPage(
  filters: TopicFilters = {},
  authConfig?: RequestConfig
): Promise<ExploreListPageResult> {
  const [topicsResult, metadataResult] = await Promise.allSettled([
    exploreService.getTopics(filters, authConfig),
    exploreService.getFiltersMetadata(authConfig),
  ]);

  if (topicsResult.status === 'rejected') {
    return { kind: 'error', status: 503 };
  }

  const topics = Array.isArray(topicsResult.value) ? topicsResult.value : [];
  const metadata =
    metadataResult.status === 'fulfilled' ? metadataResult.value : deriveMetadataFromTopics(topics);

  return {
    kind: 'ok',
    status: 200,
    topics,
    metadata,
    metadataError: metadataResult.status === 'rejected',
    filters,
  };
}

/**
 * Loads `/explore/[id]` topic detail during SSR with strict 404 vs 503 mapping.
 */
export async function loadExploreTopicPage(
  rawId: string | undefined,
  authConfig?: RequestConfig
): Promise<ExploreTopicPageResult> {
  const trimmed = rawId?.trim();
  const numericId = Number(trimmed);
  if (!trimmed || !Number.isInteger(numericId) || numericId <= 0) {
    return { kind: 'not-found', status: 404 };
  }

  try {
    const topic = await exploreService.getTopicById(numericId, authConfig);
    if (!topic || !topic.id) {
      return { kind: 'not-found', status: 404 };
    }
    return { kind: 'ok', status: 200, topic };
  } catch (err) {
    if (isApiError(err) && err.status === 404) {
      return { kind: 'not-found', status: 404 };
    }
    return { kind: 'error', status: 503 };
  }
}
