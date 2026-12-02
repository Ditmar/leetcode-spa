import '@testing-library/jest-dom/vitest';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { ProblemWorkspaceView } from './ProblemWorkspace';

import type { ProblemDetail } from '../../../types';

const ID_1 = '550e8400-e29b-41d4-a716-446655440001';
const ID_2 = '550e8400-e29b-41d4-a716-446655440002';
const ID_3 = '550e8400-e29b-41d4-a716-446655440003';

const mockProblem: ProblemDetail = {
  id: ID_1,
  slug: 'two-sum',
  number: 1,
  title: 'Two Sum',
  difficulty: 'easy',
  tags: ['Array', 'Hash Table'],
  description: 'Given an array of integers `nums` and an integer `target`, return indices.',
  examples: [
    {
      input: 'nums = [2,7,11,15], target = 9',
      output: '[0,1]',
      explanation: 'nums[0] + nums[1] == 9',
    },
  ],
  constraints: ['2 <= nums.length <= 10^4'],
  starterCode: 'function twoSum(nums, target) {\n  // Code\n}',
  acceptanceRate: 49.5,
};

describe('ProblemWorkspaceView', () => {
  it('renders problem header with title, difficulty, and navigation links', () => {
    render(
      <ProblemWorkspaceView problem={mockProblem} prevProblemId={undefined} nextProblemId={ID_2} />
    );

    expect(screen.getAllByText('1. Two Sum').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Easy').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByTestId('back-to-problems')).toHaveAttribute('href', '/problems');
    expect(screen.getByTestId('next-problem-link')).toHaveAttribute('href', `/problems/${ID_2}`);
  });

  it('renders previous problem link when prevProblemId is provided', () => {
    render(
      <ProblemWorkspaceView
        problem={{ ...mockProblem, id: ID_2, number: 2 }}
        prevProblemId={ID_1}
        nextProblemId={ID_3}
      />
    );

    expect(screen.getByTestId('prev-problem-link')).toHaveAttribute('href', `/problems/${ID_1}`);
    expect(screen.getByTestId('next-problem-link')).toHaveAttribute('href', `/problems/${ID_3}`);
  });

  it('allows switching between Description and Submissions tabs', async () => {
    const actor = userEvent.setup();
    render(<ProblemWorkspaceView problem={mockProblem} />);

    expect(screen.getByText(/Given an array of integers/)).toBeInTheDocument();

    const submissionsTab = screen.getByTestId('tab-submissions');
    await actor.click(submissionsTab);

    expect(screen.getByText('No Submissions Yet')).toBeInTheDocument();

    const descriptionTab = screen.getByTestId('tab-description');
    await actor.click(descriptionTab);

    expect(screen.getByText(/Given an array of integers/)).toBeInTheDocument();
  });

  it('renders code editor area with language selector, starter code, and action buttons', () => {
    render(<ProblemWorkspaceView problem={mockProblem} />);

    expect(screen.getByTestId('language-select')).toBeInTheDocument();
    expect(screen.getByText(/function twoSum\(nums, target\)/)).toBeInTheDocument();
    expect(screen.getByTestId('run-code-button')).toBeInTheDocument();
    expect(screen.getByTestId('submit-code-button')).toBeInTheDocument();
  });
});
