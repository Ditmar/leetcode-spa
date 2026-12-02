import { describe, expect, it } from 'vitest';

import { ExecutionStatus } from '../types';

import {
  formatDifficultyLabel,
  formatExecutionStatusLabel,
  formatExploreLevelLabel,
  mapPaginatedResponse,
  mapProblemExample,
  toApiDifficulty,
  toApiExploreLevel,
} from './mappers';

describe('mappers', () => {
  it('formats API difficulty values for UI presentation', () => {
    expect(formatDifficultyLabel('easy')).toBe('Easy');
    expect(formatDifficultyLabel('medium')).toBe('Medium');
    expect(formatDifficultyLabel('hard')).toBe('Hard');
  });

  it('formats API explore levels for UI presentation', () => {
    expect(formatExploreLevelLabel('beginner')).toBe('Beginner');
    expect(formatExploreLevelLabel('intermediate')).toBe('Intermediate');
    expect(formatExploreLevelLabel('advanced')).toBe('Advanced');
  });

  it('formats execution status values for UI presentation', () => {
    expect(formatExecutionStatusLabel(ExecutionStatus.ACCEPTED)).toBe('Accepted');
    expect(formatExecutionStatusLabel(ExecutionStatus.WRONG_ANSWER)).toBe('Wrong Answer');
    expect(formatExecutionStatusLabel(ExecutionStatus.TIME_LIMIT_EXCEEDED)).toBe(
      'Time Limit Exceeded'
    );
  });

  it('normalizes difficulty and explore level casing to lowercase API enums', () => {
    expect(toApiDifficulty('EASY')).toBe('easy');
    expect(toApiDifficulty('Medium')).toBe('medium');
    expect(() => toApiDifficulty('extreme')).toThrow();

    expect(toApiExploreLevel('Beginner')).toBe('beginner');
    expect(toApiExploreLevel('ADVANCED')).toBe('advanced');
    expect(() => toApiExploreLevel('expert')).toThrow();
  });

  it('maps string and object problem examples into structured ProblemExample', () => {
    expect(
      mapProblemExample('Input: nums = [1,2], target = 3\nOutput: [0,1]\nExplanation: 1 + 2 = 3')
    ).toEqual({
      input: 'nums = [1,2], target = 3',
      output: '[0,1]',
      explanation: '1 + 2 = 3',
    });

    expect(mapProblemExample({ input: 'a', output: 'b' })).toEqual({
      input: 'a',
      output: 'b',
    });
  });

  it('normalizes both ADR-003 and nested paginated envelopes', () => {
    expect(
      mapPaginatedResponse({
        data: [{ id: '1' }],
        meta: { page: 1, pageSize: 10, total: 1, totalPages: 1 },
      })
    ).toEqual({
      data: [{ id: '1' }],
      meta: { page: 1, pageSize: 10, total: 1, totalPages: 1 },
    });

    expect(
      mapPaginatedResponse({
        data: {
          data: [{ id: '2' }],
          meta: { page: 2, pageSize: 5, total: 10, totalPages: 2 },
        },
      })
    ).toEqual({
      data: [{ id: '2' }],
      meta: { page: 2, pageSize: 5, total: 10, totalPages: 2 },
    });
  });
});
