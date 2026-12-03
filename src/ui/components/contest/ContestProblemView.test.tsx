import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import MuiThemeProvider from '../../../style-library/provider/MuiThemeProvider';

import { ContestProblemContent } from './ContestProblemView';

import type { ContestDetail } from '../../../services/contests/contestsService.types';
import type { ProblemDetail } from '../../../services/problems/problemsService.types';

const contest: ContestDetail = {
  id: 10,
  title: 'Weekly Contest 10',
  status: 'active',
  startTime: '2026-12-02T16:00:00.000Z',
  endTime: '2026-12-02T19:00:00.000Z',
  problems: [
    { id: 101, title: 'Two Sum', difficulty: 'easy', score: 100 },
    { id: 102, title: 'Median Finder', difficulty: 'hard', score: 300 },
  ],
};

const problem: ProblemDetail = {
  id: 101,
  title: 'Two Sum',
  difficulty: 'Easy',
  acceptance: 52.3,
  description: 'Return indices of the two numbers.',
  examples: [],
  constraints: [],
  tags: ['Array'],
  starterCode: 'function twoSum() {}',
};

describe('ContestProblemView', () => {
  it('renders contest header, problem switcher links, and reused ProblemWorkspaceView', () => {
    render(
      <MuiThemeProvider>
        <ContestProblemContent contest={contest} problem={problem} />
      </MuiThemeProvider>
    );

    expect(screen.getByRole('link', { name: /Back to contest/i })).toHaveAttribute(
      'href',
      '/contest/10'
    );
    expect(screen.getByText('Weekly Contest 10')).toBeInTheDocument();
    expect(screen.getByText('100 pts')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'P2: Median Finder (300 pts)' })).toHaveAttribute(
      'href',
      '/contest/10/problems/102'
    );
    expect(
      screen.getAllByRole('heading', { name: /101\. Two Sum/i }).length
    ).toBeGreaterThanOrEqual(1);
  });
});
