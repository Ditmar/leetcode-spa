import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';

import { ProblemList } from './ProblemList';
import { MOCK_PROBLEMS, STATUS_COLOR_MAP } from './ProblemList.constants';

import type { Problem } from '../../types';

const mockProblems: Problem[] = MOCK_PROBLEMS;

const defaultProps = {
  problems: mockProblems,
  selectedProblemId: mockProblems[0].id,
  onSelectProblem: vi.fn(),
};

describe('ProblemList', () => {
  it('renders all problems', () => {
    render(<ProblemList {...defaultProps} />);
    mockProblems.forEach((problem) => {
      expect(screen.getByText(problem.title)).toBeInTheDocument();
    });
  });

  it('renders the Problems header', () => {
    render(<ProblemList {...defaultProps} />);
    expect(screen.getByText('Problems')).toBeInTheDocument();
  });

  it('calls onSelectProblem with the correct id on click', async () => {
    const user = userEvent.setup();
    const onSelectProblem = vi.fn();
    render(<ProblemList {...defaultProps} onSelectProblem={onSelectProblem} />);

    await user.click(screen.getByTestId(`problem-item-${mockProblems[1].id}`));

    expect(onSelectProblem).toHaveBeenCalledTimes(1);
    expect(onSelectProblem).toHaveBeenCalledWith(mockProblems[1].id);
  });

  it('marks the selected item with aria-current="true"', () => {
    render(<ProblemList {...defaultProps} selectedProblemId={mockProblems[2].id} />);
    expect(screen.getByTestId(`problem-item-${mockProblems[2].id}`)).toHaveAttribute(
      'aria-current',
      'true'
    );
  });

  it('does not set aria-current on non-selected items', () => {
    render(<ProblemList {...defaultProps} selectedProblemId={mockProblems[0].id} />);
    expect(screen.getByTestId(`problem-item-${mockProblems[1].id}`)).not.toHaveAttribute(
      'aria-current'
    );
  });

  it('renders correct status icon — solved', () => {
    render(<ProblemList {...defaultProps} />);
    expect(screen.getByLabelText('Solved')).toBeInTheDocument();
  });

  it('renders correct status icon — attempted', () => {
    render(<ProblemList {...defaultProps} />);
    expect(screen.getByLabelText('Attempted')).toBeInTheDocument();
  });

  it('renders correct status icons — unsolved (4 items)', () => {
    render(<ProblemList {...defaultProps} />);
    expect(screen.getAllByLabelText('Unsolved')).toHaveLength(4);
  });

  it('renders acceptance rates for all problems', () => {
    render(<ProblemList {...defaultProps} />);
    expect(screen.getByText('49.2%')).toBeInTheDocument();
    expect(screen.getByText('41.8%')).toBeInTheDocument();
    expect(screen.getByText('33.9%')).toBeInTheDocument();
  });

  it('renders the empty state when problems array is empty', () => {
    render(<ProblemList problems={[]} selectedProblemId="" onSelectProblem={vi.fn()} />);
    expect(screen.getByText('No problems found.')).toBeInTheDocument();
  });

  it('renders loading skeletons when loading is true', () => {
    render(<ProblemList {...defaultProps} loading />);

    expect(screen.getByRole('status', { name: 'Loading list' })).toBeInTheDocument();

    expect(screen.queryByTestId('problem-item-1')).not.toBeInTheDocument();
  });

  it('renders the error message when an error occurs', () => {
    render(
      <ProblemList
        {...defaultProps}
        error={{
          message: 'Failed to load problems',
          code: 'SERVER_ERROR',
          status: 500,
        }}
        onRetry={vi.fn()}
      />
    );

    expect(screen.getByText('Failed to load problems')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });

  it('calls onRetry when the retry button is clicked', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(
      <ProblemList
        {...defaultProps}
        error={{
          message: 'Failed to load problems',
          code: 'SERVER_ERROR',
          status: 500,
        }}
        onRetry={onRetry}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Retry' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('items are keyboard-focusable', () => {
    render(<ProblemList {...defaultProps} />);
    const firstItem = screen.getByTestId(`problem-item-${mockProblems[0].id}`);
    firstItem.focus();
    expect(firstItem).toHaveFocus();
  });

  it('STATUS_COLOR_MAP covers all ProblemStatus values', () => {
    const allStatuses: string[] = ['solved', 'attempted', 'unsolved'];
    allStatuses.forEach((status) => {
      expect(STATUS_COLOR_MAP).toHaveProperty(status);
    });
  });
});
