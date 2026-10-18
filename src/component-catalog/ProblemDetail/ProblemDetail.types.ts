
import type { ApiError } from '../../services/api/apiClient.types';

export interface ProblemExampleObject {
  input: string;
  output: string;
  explanation?: string;
}

export type ProblemExample = string | ProblemExampleObject;

export interface Problem {
  id: number;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  tags: string[];
  description: string;
  examples: ProblemExample[];
  constraints: string[];
  acceptance?: number;
  status?: 'solved' | 'attempted' | 'unsolved';
  starterCode?: string;
}

export interface ProblemDetailProps {
  problem?: Problem | null;
  loading?: boolean;
  error?: ApiError | null;
  onRetry?: () => void;
}

export type ProblemDifficulty = Problem['difficulty'];
