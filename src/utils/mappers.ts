import { ExecutionStatus } from '../types/submission';

import type { ApiResponse } from '../types/api';
import type { Difficulty, ExploreLevel, PaginatedResponse, PaginationMeta } from '../types/common';
import type { ProblemExample } from '../types/problem';

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

const EXPLORE_LEVEL_LABELS: Record<ExploreLevel, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

const EXECUTION_STATUS_LABELS: Record<ExecutionStatus, string> = {
  [ExecutionStatus.ACCEPTED]: 'Accepted',
  [ExecutionStatus.WRONG_ANSWER]: 'Wrong Answer',
  [ExecutionStatus.TIME_LIMIT_EXCEEDED]: 'Time Limit Exceeded',
  [ExecutionStatus.RUNTIME_ERROR]: 'Runtime Error',
  [ExecutionStatus.COMPILE_ERROR]: 'Compile Error',
  [ExecutionStatus.PENDING]: 'Pending',
  [ExecutionStatus.RUNNING]: 'Running',
};

/** Maps lowercase API difficulty (`'easy' | 'medium' | 'hard'`) to UI display label. */
export function formatDifficultyLabel(difficulty: Difficulty): string {
  return DIFFICULTY_LABELS[difficulty];
}

/** Maps lowercase API explore level (`'beginner' | 'intermediate' | 'advanced'`) to UI display label. */
export function formatExploreLevelLabel(level: ExploreLevel): string {
  return EXPLORE_LEVEL_LABELS[level];
}

/** Maps lowercase API execution status to UI display label. */
export function formatExecutionStatusLabel(status: ExecutionStatus): string {
  return EXECUTION_STATUS_LABELS[status];
}

/** Normalizes any casing of a difficulty string from an API payload into `Difficulty`. */
export function toApiDifficulty(value: string): Difficulty {
  const normalized = value.trim().toLowerCase();
  if (normalized === 'easy' || normalized === 'medium' || normalized === 'hard') {
    return normalized;
  }
  throw new Error(`Unsupported difficulty value: ${value}`);
}

/** Normalizes any casing of an explore level string from an API payload into `ExploreLevel`. */
export function toApiExploreLevel(value: string): ExploreLevel {
  const normalized = value.trim().toLowerCase();
  if (normalized === 'beginner' || normalized === 'intermediate' || normalized === 'advanced') {
    return normalized;
  }
  throw new Error(`Unsupported explore level value: ${value}`);
}

/** Parses a legacy string example or passes through a structured `ProblemExample`. */
export function mapProblemExample(raw: string | ProblemExample): ProblemExample {
  if (typeof raw === 'object' && raw !== null) {
    return {
      input: raw.input ?? '',
      output: raw.output ?? '',
      ...(raw.explanation ? { explanation: raw.explanation } : {}),
    };
  }

  const text = String(raw ?? '');
  const inputMatch = text.match(/Input:\s*([^\n]+)/i);
  const outputMatch = text.match(/Output:\s*([^\n]+)/i);
  const expMatch = text.match(/Explanation:\s*([\s\S]+)/i);

  if (inputMatch || outputMatch) {
    return {
      input: inputMatch ? inputMatch[1].trim() : '',
      output: outputMatch ? outputMatch[1].trim() : '',
      ...(expMatch ? { explanation: expMatch[1].trim() } : {}),
    };
  }

  return {
    input: text,
    output: '',
  };
}

/**
 * Normalizes an ADR-003 paginated response (`{ data: T[], meta }`) or a nested
 * `{ data: { data: T[], meta } }` envelope into `PaginatedResponse<T>`.
 */
export function mapPaginatedResponse<T>(
  response: ApiResponse<T[] | PaginatedResponse<T>>,
  fallbackPage = 1,
  fallbackPageSize = 20
): PaginatedResponse<T> {
  if (Array.isArray(response.data)) {
    const items = response.data;
    const meta: PaginationMeta = response.meta ?? {
      page: fallbackPage,
      pageSize: fallbackPageSize,
      total: items.length,
      totalPages: Math.max(1, Math.ceil(items.length / Math.max(1, fallbackPageSize))),
    };
    return { data: items, meta };
  }

  return {
    data: response.data.data,
    meta: response.data.meta ?? response.meta,
  };
}
