import type { Difficulty, ExploreLevel, UUID } from './common';

export type TopicDifficulty = ExploreLevel;
export type TopicProblemDifficulty = Difficulty;

export interface TopicFilters {
  category?: string;
  difficulty?: TopicDifficulty;
}

export interface ExploreTopic {
  id: UUID;
  slug?: string;
  title: string;
  description: string;
  category: string;
  difficulty: TopicDifficulty;
  icon: string;
  totalProblems: number;
  progress: number;
}

export interface TopicProblem {
  id: UUID;
  slug?: string;
  number?: number;
  title: string;
  difficulty: TopicProblemDifficulty;
  completed: boolean;
}

export interface TopicDetail extends ExploreTopic {
  problems: TopicProblem[];
}

export interface TopicProgress {
  topicId: UUID;
  problemId?: UUID;
  completed?: boolean;
  completedProblems?: number;
  totalProblems: number;
  progress: number;
}

export interface FiltersMetadata {
  categories: string[];
  difficulties: TopicDifficulty[];
}
