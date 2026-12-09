import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ProblemsTable } from './ProblemsTable';

describe('canonical problem navigation', () => {
  it('displays the problem number while linking to its UUID', () => {
    const id = '550e8400-e29b-41d4-a716-446655440000';
    render(
      <ProblemsTable
        problems={[{ id, number: 7, title: 'Two Sum', difficulty: 'Easy', tags: [] }]}
      />
    );
    expect(screen.getByRole('cell', { name: '7' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Two Sum' })).toHaveAttribute(
      'href',
      '/problems/' + id
    );
    expect(screen.queryByRole('cell', { name: id })).not.toBeInTheDocument();
  });
});
