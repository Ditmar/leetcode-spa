import { problemListTokens } from '../../style-library/theme/theme';

import { DIFFICULTY_COLOR_MAP, STATUS_COLOR_MAP } from './ProblemList.constants';

import type { Difficulty, ProblemStatus } from '../../types';

export function getDifficultyChipColor(difficulty: Difficulty): 'success' | 'warning' | 'error' {
  return DIFFICULTY_COLOR_MAP[difficulty];
}

export function getDifficultyTextColor(difficulty: Difficulty): string {
  const map: Record<Difficulty, string> = {
    easy: problemListTokens.colors.easy,
    medium: problemListTokens.colors.medium,
    hard: problemListTokens.colors.hard,
  };
  return map[difficulty];
}

export function getStatusIconColor(status: ProblemStatus): 'success' | 'warning' | 'disabled' {
  return STATUS_COLOR_MAP[status];
}

export function formatAcceptanceRate(rate?: number): string {
  return typeof rate === 'number' ? `${rate.toFixed(1)}%` : '--';
}
