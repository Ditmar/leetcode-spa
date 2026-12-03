import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import MuiThemeProvider from '../../../style-library/provider/MuiThemeProvider';
import { ExploreContent } from '../Explorer';

import type { ExploreTopic, FiltersMetadata } from '../../../services/explore/exploreService.types';

const mockGetTopics = vi.fn();
const mockGetFiltersMetadata = vi.fn();
const mockHydrateFromServer = vi.fn();

vi.mock('../../../services/explore/exploreService', () => ({
  exploreService: {
    getTopics: (...args: unknown[]) => mockGetTopics(...args),
    getFiltersMetadata: (...args: unknown[]) => mockGetFiltersMetadata(...args),
  },
}));

vi.mock('../../../services/auth/authService.active', () => ({
  default: {
    hydrateFromServer: (...args: unknown[]) => mockHydrateFromServer(...args),
  },
}));

const sampleTopics: ExploreTopic[] = [
  {
    id: 1,
    title: 'Arrays & Hashing',
    description: 'Practice foundational array and hash map problems.',
    category: 'Data Structures',
    difficulty: 'Beginner',
    icon: 'array',
    totalProblems: 5,
    progress: 60,
  },
  {
    id: 2,
    title: 'Graph Traversal',
    description: 'Master BFS, DFS, and shortest paths.',
    category: 'Algorithms',
    difficulty: 'Intermediate',
    icon: 'graph',
    totalProblems: 8,
    progress: 25,
  },
];

const sampleMetadata: FiltersMetadata = {
  categories: ['Algorithms', 'Data Structures'],
  difficulties: ['Beginner', 'Intermediate', 'Advanced'],
};

function renderWithTheme(ui: React.ReactElement) {
  return render(<MuiThemeProvider>{ui}</MuiThemeProvider>);
}

describe('ExplorePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockHydrateFromServer.mockResolvedValue(null);
    window.history.replaceState(null, '', '/explore');
  });

  it('renders topic cards with category, difficulty, progress bar, and detail links', () => {
    renderWithTheme(
      <ExploreContent initialTopics={sampleTopics} initialMetadata={sampleMetadata} />
    );

    expect(screen.getByRole('heading', { name: 'Explore Topics' })).toBeInTheDocument();
    expect(screen.getByText('Arrays & Hashing')).toBeInTheDocument();
    expect(screen.getByText('60% complete')).toBeInTheDocument();
    expect(screen.getByText('Graph Traversal')).toBeInTheDocument();
    expect(screen.getByText('25% complete')).toBeInTheDocument();

    const links = screen.getAllByRole('link', { name: /Open topic/i });
    expect(links[0]).toHaveAttribute('href', '/explore/1');
    expect(links[1]).toHaveAttribute('href', '/explore/2');
  });

  it('filters topics by category and difficulty and clears filters', async () => {
    mockGetTopics.mockResolvedValueOnce([sampleTopics[1]]);
    mockGetTopics.mockResolvedValueOnce(sampleTopics);

    renderWithTheme(
      <ExploreContent initialTopics={sampleTopics} initialMetadata={sampleMetadata} />
    );

    fireEvent.mouseDown(screen.getByLabelText('Category'));
    fireEvent.click(screen.getByRole('option', { name: 'Algorithms' }));

    await waitFor(() => {
      expect(mockGetTopics).toHaveBeenCalledWith({ category: 'Algorithms' });
      expect(screen.getByText('Graph Traversal')).toBeInTheDocument();
      expect(screen.queryByText('Arrays & Hashing')).not.toBeInTheDocument();
      expect(window.location.search).toBe('?category=Algorithms');
    });

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

    await waitFor(() => {
      expect(mockGetTopics).toHaveBeenLastCalledWith({});
      expect(screen.getByText('Arrays & Hashing')).toBeInTheDocument();
      expect(window.location.search).toBe('');
    });
  });

  it('shows empty state with reset action when filtered list is empty', async () => {
    mockGetTopics.mockResolvedValueOnce([]);
    mockGetTopics.mockResolvedValueOnce(sampleTopics);

    renderWithTheme(
      <ExploreContent initialTopics={sampleTopics} initialMetadata={sampleMetadata} />
    );

    fireEvent.mouseDown(screen.getByLabelText('Difficulty'));
    fireEvent.click(screen.getByRole('option', { name: 'Advanced' }));

    await waitFor(() => {
      expect(screen.getByText('No topics found')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Reset filters' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }));

    await waitFor(() => {
      expect(screen.getByText('Arrays & Hashing')).toBeInTheDocument();
    });
  });

  it('shows error alert with retry button when loading fails on mount', async () => {
    mockGetTopics.mockRejectedValueOnce(new Error('Network error'));
    mockGetTopics.mockResolvedValueOnce([sampleTopics[0]]);
    mockGetFiltersMetadata.mockResolvedValue(sampleMetadata);

    renderWithTheme(<ExploreContent />);

    await waitFor(() => {
      expect(screen.getByText('Could not load topics')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

    await waitFor(() => {
      expect(screen.getByText('Arrays & Hashing')).toBeInTheDocument();
    });
  });

  it('ignores out-of-order responses when changing filters rapidly', async () => {
    let resolveSlow!: (value: ExploreTopic[]) => void;
    let resolveFast!: (value: ExploreTopic[]) => void;

    mockGetTopics
      .mockImplementationOnce(
        () =>
          new Promise<ExploreTopic[]>((resolve) => {
            resolveSlow = resolve;
          })
      )
      .mockImplementationOnce(
        () =>
          new Promise<ExploreTopic[]>((resolve) => {
            resolveFast = resolve;
          })
      );

    renderWithTheme(
      <ExploreContent initialTopics={sampleTopics} initialMetadata={sampleMetadata} />
    );

    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Category' }));
    fireEvent.click(screen.getByRole('option', { name: 'Algorithms' }));

    fireEvent.mouseDown(screen.getByRole('combobox', { name: 'Category' }));
    fireEvent.click(screen.getByRole('option', { name: 'Data Structures' }));

    resolveFast([sampleTopics[0]]);

    await waitFor(() => {
      expect(screen.getByText('Arrays & Hashing')).toBeInTheDocument();
      expect(screen.queryByText('Graph Traversal')).not.toBeInTheDocument();
    });

    resolveSlow([sampleTopics[1]]);

    await waitFor(() => {
      expect(screen.getByText('Arrays & Hashing')).toBeInTheDocument();
      expect(screen.queryByText('Graph Traversal')).not.toBeInTheDocument();
    });
  });
});
