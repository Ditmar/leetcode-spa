export type TopicDifficulty = 'beginner' | 'intermediate' | 'advanced';

export type TopicProblemDifficulty = 'easy' | 'medium' | 'hard';

export interface TopicFilters {
  category?: string;
  difficulty?: TopicDifficulty;
}

export interface ExploreTopic {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: TopicDifficulty;
  icon: string;
  totalProblems: number;
  progress: number;
}

export interface TopicProblem {
  id: string;
  slug?: string;
  title: string;
  difficulty: TopicProblemDifficulty;
  completed: boolean;
}

export interface TopicDetail extends ExploreTopic {
  problems: TopicProblem[];
}

export interface TopicProgress {
  topicId: string;
  problemId?: string;
  completed?: boolean;
  completedProblems?: number;
  totalProblems: number;
  progress: number;
}

export interface FiltersMetadata {
  categories: string[];
  difficulties: TopicDifficulty[];
}
