import type { ExploreLevel, UUID } from './common';

export interface TopicFilters {
  category?: string;
  difficulty?: ExploreLevel;
}

export interface ExploreTopic {
  id: UUID;
  slug?: string;
  title: string;
  description: string;
  category: string;
  difficulty: ExploreLevel;
  icon: string;
  totalProblems: number;
  progress: number;
}

export interface TopicProblem {
  id: UUID;
  slug?: string;
  number?: number;
  title: string;
  difficulty: ExploreLevel;
  completed: boolean;
}

export interface TopicDetail extends ExploreTopic {
  problems: TopicProblem[];
}

export interface TopicProgress {
  topicId: UUID;
  progress: number;
  totalProblems: number;
}

export interface FiltersMetadata {
  categories: string[];
  difficulties: ExploreLevel[];
}
