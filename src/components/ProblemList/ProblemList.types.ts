import type { ApiError, Difficulty, Problem, ProblemStatus, UUID } from '../../types';

export interface ProblemListProps {
  problems: Problem[];
  selectedProblemId?: UUID;
  onSelectProblem: (id: UUID) => void;
  loading?: boolean;
  error?: ApiError | null;
  onRetry?: () => void;
}
export interface UseProblemListReturn {
  getStatusIcon: (status: ProblemStatus) => React.ReactElement;
  getDifficultyColor: (difficulty: Difficulty) => 'success' | 'warning' | 'error';
  isSelected: (id: UUID) => boolean;
}
