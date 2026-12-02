import type { Difficulty, PaginatedResponse, UUID } from './common';

export type ProblemStatus = 'solved' | 'attempted' | 'unsolved';

export interface ProblemExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface Problem {
  id: UUID;
  slug: string;
  number: number;
  title: string;
  difficulty: Difficulty;
  tags: string[];
  acceptanceRate?: number;
  status?: ProblemStatus;
}

export interface ProblemDetail extends Problem {
  description: string;
  examples: ProblemExample[];
  constraints: string[];
  starterCode?: string;
}

export interface ProblemFilters {
  search?: string;
  difficulty?: Difficulty;
  status?: ProblemStatus;
  tag?: string;
  /**
   * 1-based page number.
   * Must be >= 1.
   * @default 1
   */
  page?: number;
  /**
   * Number of items per page.
   * Accepted range: 1–100.
   * @default 20
   */
  pageSize?: number;
}

export type ProblemListResponse = PaginatedResponse<Problem>;

export interface ProblemStats {
  total: number;
  solved: number;
  attempted: number;
}
