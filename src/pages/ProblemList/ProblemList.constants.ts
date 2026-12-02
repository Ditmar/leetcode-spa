import type { Difficulty, Problem, ProblemStatus } from '../../types';

export const STATUS_COLOR_MAP: Record<ProblemStatus, 'success' | 'warning' | 'disabled'> = {
  solved: 'success',
  attempted: 'warning',
  unsolved: 'disabled',
} as const;

export const DIFFICULTY_COLOR_MAP: Record<Difficulty, 'success' | 'warning' | 'error'> = {
  easy: 'success',
  medium: 'warning',
  hard: 'error',
} as const;

export const MOCK_PROBLEMS: Problem[] = [
  {
    id: '550e8400-e29b-41d4-a716-446655440001',
    slug: 'two-sum',
    number: 1,
    title: 'Two Sum',
    difficulty: 'easy',
    tags: ['arrays', 'hash-table'],
    acceptanceRate: 49.2,
    status: 'solved',
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440002',
    slug: 'add-two-numbers',
    number: 2,
    title: 'Add Two Numbers',
    difficulty: 'medium',
    tags: ['linked-list', 'math', 'recursion'],
    acceptanceRate: 41.8,
    status: 'attempted',
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440003',
    slug: 'longest-substring-without-repeating-characters',
    number: 3,
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'medium',
    tags: ['hash-table', 'string', 'sliding-window'],
    acceptanceRate: 33.9,
    status: 'unsolved',
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440004',
    slug: 'median-of-two-sorted-arrays',
    number: 4,
    title: 'Median of Two Sorted Arrays',
    difficulty: 'hard',
    tags: ['arrays', 'binary-search', 'divide-and-conquer'],
    acceptanceRate: 38.2,
    status: 'unsolved',
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440005',
    slug: 'valid-parentheses',
    number: 5,
    title: 'Valid Parentheses',
    difficulty: 'easy',
    tags: ['string', 'stack'],
    acceptanceRate: 40.1,
    status: 'unsolved',
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440006',
    slug: 'merge-two-sorted-lists',
    number: 6,
    title: 'Merge Two Sorted Lists',
    difficulty: 'easy',
    tags: ['linked-list', 'recursion'],
    acceptanceRate: 62.3,
    status: 'unsolved',
  },
];
