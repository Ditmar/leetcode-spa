import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getCourses } from '../../../services/courses/coursesService';

import CoursesPage from './CoursesPage';

import type {
  Course,
  CoursesPage as CoursesPageData,
} from '../../../services/courses/coursesService.types';

vi.mock('../../../services/courses/coursesService', () => ({
  DEFAULT_COURSES_PAGE_SIZE: 9,
  getCourses: vi.fn(),
}));

const getCoursesMock = vi.mocked(getCourses);

function course(id: string, title: string, lessons = 4): Course {
  return { id, title, description: `About ${title}`, numberOfLessons: lessons };
}

function pageOf(items: Course[], page = 1, totalPages = 1): CoursesPageData {
  return {
    items,
    pagination: { page, pageSize: 9, total: items.length, totalPages },
  };
}

beforeEach(() => {
  getCoursesMock.mockReset();
});

describe('CoursesPage', () => {
  it('lists the courses with a link to each one', async () => {
    getCoursesMock.mockResolvedValue(
      pageOf([course('a-1', 'Algorithms', 1), course('b-2', 'Graphs')])
    );

    render(<CoursesPage />);

    expect(await screen.findByText('Algorithms')).toBeTruthy();
    expect(screen.getByText('Graphs')).toBeTruthy();
    expect(screen.getByText('1 lesson')).toBeTruthy();
    expect(screen.getByText('4 lessons')).toBeTruthy();
    const links = screen.getAllByTestId('course-card');
    expect(links[0].getAttribute('href')).toBe('/courses/a-1');
  });

  it('asks for the first page, newest first, on load', async () => {
    getCoursesMock.mockResolvedValue(pageOf([]));

    render(<CoursesPage />);
    await screen.findByText('There are no courses yet.');

    expect(getCoursesMock).toHaveBeenCalledWith({
      page: 1,
      pageSize: 9,
      search: '',
      orderBy: 'createdAt',
    });
  });

  it('searches when the form is submitted and goes back to page 1', async () => {
    const actor = userEvent.setup();
    getCoursesMock.mockResolvedValue(pageOf([course('a-1', 'Algorithms')], 1, 3));

    render(<CoursesPage />);
    await screen.findByText('Algorithms');

    await actor.type(screen.getByLabelText('Search courses'), ' graphs ');
    await actor.click(screen.getByRole('button', { name: 'Search' }));

    await waitFor(() =>
      expect(getCoursesMock).toHaveBeenLastCalledWith({
        page: 1,
        pageSize: 9,
        search: 'graphs',
        orderBy: 'createdAt',
      })
    );
  });

  it('shows a message with the search term when nothing matches', async () => {
    const actor = userEvent.setup();
    getCoursesMock.mockResolvedValueOnce(pageOf([course('a-1', 'Algorithms')]));
    getCoursesMock.mockResolvedValue(pageOf([]));

    render(<CoursesPage />);
    await screen.findByText('Algorithms');

    await actor.type(screen.getByLabelText('Search courses'), 'zzz');
    await actor.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByText('No courses match "zzz".')).toBeTruthy();
  });

  it('changes the sort order', async () => {
    const actor = userEvent.setup();
    getCoursesMock.mockResolvedValue(pageOf([course('a-1', 'Algorithms')]));

    render(<CoursesPage />);
    await screen.findByText('Algorithms');

    await actor.click(screen.getByRole('combobox', { name: 'Sort by' }));
    await actor.click(screen.getByRole('option', { name: 'Title (A-Z)' }));

    await waitFor(() =>
      expect(getCoursesMock).toHaveBeenLastCalledWith(expect.objectContaining({ orderBy: 'title' }))
    );
  });

  it('moves to another page with the pagination', async () => {
    const actor = userEvent.setup();
    getCoursesMock.mockResolvedValue(pageOf([course('a-1', 'Algorithms')], 1, 3));

    render(<CoursesPage />);
    await screen.findByText('Algorithms');

    await actor.click(screen.getByRole('button', { name: /go to page 2/i }));

    await waitFor(() =>
      expect(getCoursesMock).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }))
    );
  });

  it('hides the pagination when there is a single page', async () => {
    getCoursesMock.mockResolvedValue(pageOf([course('a-1', 'Algorithms')], 1, 1));

    render(<CoursesPage />);
    await screen.findByText('Algorithms');

    expect(screen.queryByRole('navigation', { name: /pagination/i })).toBeNull();
  });

  it('shows the error and lets the user try again', async () => {
    const actor = userEvent.setup();
    getCoursesMock.mockRejectedValueOnce({
      status: 503,
      code: 'UNAVAILABLE',
      message: 'Service down',
    });
    getCoursesMock.mockResolvedValue(pageOf([course('a-1', 'Algorithms')]));

    render(<CoursesPage />);

    // API errors are plain objects, not Error instances: the server message is shown.
    expect(await screen.findByText('Service down')).toBeTruthy();
    await actor.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('Algorithms')).toBeTruthy();
  });

  it('shows a generic message when the failure is not an API error', async () => {
    getCoursesMock.mockRejectedValue(new Error('internal detail'));

    render(<CoursesPage />);

    expect(await screen.findByText('We could not load the courses.')).toBeTruthy();
    expect(screen.queryByText('internal detail')).toBeNull();
  });
});
