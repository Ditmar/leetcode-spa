import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useAuth } from '../../../services/auth/useAuth';
import { getMyCourses } from '../../../services/courses/coursesService';

import { MyCoursesContent } from './MyCoursesPage';

import type { AuthContextValue } from '../../../services/auth/authContext';
import type { AuthUser } from '../../../services/auth/authService.types';

vi.mock('../../../services/auth/useAuth', () => ({ useAuth: vi.fn() }));
vi.mock('../../../services/courses/coursesService', () => ({ getMyCourses: vi.fn() }));

const useAuthMock = vi.mocked(useAuth);
const getMyCoursesMock = vi.mocked(getMyCourses);

const user: AuthUser = { id: 'u-1', username: 'jhoel', email: 'jhoel@example.com', role: 'user' };

function setAuth(currentUser: AuthUser | null, isLoading = false) {
  useAuthMock.mockReturnValue({
    user: currentUser,
    isAuthenticated: Boolean(currentUser),
    isLoading,
    hydrationError: null,
    signIn: vi.fn(),
    signUp: vi.fn(),
    signOut: vi.fn(),
  } as AuthContextValue);
}

beforeEach(() => {
  vi.resetAllMocks();
  setAuth(user);
});

describe('MyCoursesContent', () => {
  it('lists the courses the user is enrolled in', async () => {
    getMyCoursesMock.mockResolvedValue([
      {
        id: 'c-1',
        title: 'Algorithms 101',
        description: 'Sorting',
        numberOfLessons: 12,
        enrolledAt: '2026-11-02T10:00:00.000Z',
      },
      { id: 'c-2', title: 'Graphs', description: 'BFS', numberOfLessons: 1, enrolledAt: null },
    ]);

    render(<MyCoursesContent />);

    expect(await screen.findByText('Algorithms 101')).toBeTruthy();
    expect(screen.getByText('Graphs')).toBeTruthy();
    expect(screen.getByText(/Enrolled on/)).toBeTruthy();
    expect(screen.getAllByTestId('course-card')[0].getAttribute('href')).toBe('/courses/c-1');
  });

  it('points to the course list when there are no enrollments', async () => {
    getMyCoursesMock.mockResolvedValue([]);

    render(<MyCoursesContent />);

    expect(await screen.findByText(/not enrolled in any course yet/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Browse the courses' }).getAttribute('href')).toBe(
      '/courses'
    );
  });

  it('asks a signed-out visitor to sign in, without calling the API', async () => {
    const actor = userEvent.setup();
    setAuth(null);

    render(<MyCoursesContent />);

    expect(screen.getByText('Sign in to see the courses you are enrolled in.')).toBeTruthy();
    expect(getMyCoursesMock).not.toHaveBeenCalled();

    await actor.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('waits for the session before deciding', () => {
    setAuth(null, true);

    render(<MyCoursesContent />);

    expect(screen.queryByText('Sign in to see the courses you are enrolled in.')).toBeNull();
    expect(screen.getByRole('progressbar')).toBeTruthy();
  });

  it('shows the error and lets the user try again', async () => {
    const actor = userEvent.setup();
    getMyCoursesMock.mockRejectedValueOnce({
      status: 503,
      code: 'UNAVAILABLE',
      message: 'Service down',
    });
    getMyCoursesMock.mockResolvedValue([]);

    render(<MyCoursesContent />);

    expect(await screen.findByText('Service down')).toBeTruthy();
    await actor.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText(/not enrolled in any course yet/)).toBeTruthy();
  });
});
