import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useAuth } from '../../../services/auth/useAuth';
import {
  enrollInCourse,
  getCourseById,
  getCourseErrorKind,
  getMyCourses,
} from '../../../services/courses/coursesService';

import { CourseDetailContent } from './CourseDetailPage';

import type { AuthContextValue } from '../../../services/auth/authContext';
import type { AuthUser } from '../../../services/auth/authService.types';

vi.mock('../../../services/auth/useAuth', () => ({ useAuth: vi.fn() }));
vi.mock('../../../services/courses/coursesService', () => ({
  getCourseById: vi.fn(),
  enrollInCourse: vi.fn(),
  getMyCourses: vi.fn(),
  getCourseErrorKind: vi.fn(),
}));

const useAuthMock = vi.mocked(useAuth);
const getCourseByIdMock = vi.mocked(getCourseById);
const enrollMock = vi.mocked(enrollInCourse);
const getMyCoursesMock = vi.mocked(getMyCourses);
const errorKindMock = vi.mocked(getCourseErrorKind);

const user: AuthUser = { id: 'u-1', username: 'jhoel', email: 'jhoel@example.com', role: 'user' };
const course = {
  id: 'c-1',
  title: 'Algorithms 101',
  description: 'Sorting and searching',
  numberOfLessons: 12,
};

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
  getCourseByIdMock.mockResolvedValue(course);
  getMyCoursesMock.mockResolvedValue([]);
  errorKindMock.mockReturnValue('unknown');
  setAuth(null);
});

describe('CourseDetailContent', () => {
  it('shows the course', async () => {
    render(<CourseDetailContent courseId="c-1" />);

    expect(await screen.findByRole('heading', { name: 'Algorithms 101' })).toBeTruthy();
    expect(screen.getByText('Sorting and searching')).toBeTruthy();
    expect(screen.getByText('12 lessons')).toBeTruthy();
  });

  it('says so when the course does not exist (404)', async () => {
    getCourseByIdMock.mockRejectedValue({ status: 404, code: 'NOT_FOUND', message: 'nope' });
    errorKindMock.mockReturnValue('not-found');

    render(<CourseDetailContent courseId="missing" />);

    expect(
      await screen.findByText('This course does not exist or is no longer available.')
    ).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Enroll' })).toBeNull();
  });

  it('lets the user retry when the course fails to load', async () => {
    const actor = userEvent.setup();
    getCourseByIdMock.mockRejectedValueOnce(new Error('boom'));

    render(<CourseDetailContent courseId="c-1" />);
    await actor.click(await screen.findByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('heading', { name: 'Algorithms 101' })).toBeTruthy();
  });

  describe('signed in', () => {
    beforeEach(() => setAuth(user));

    it('enrolls and links to my courses', async () => {
      const actor = userEvent.setup();
      enrollMock.mockResolvedValue({ enrollmentId: 'e-1' });

      render(<CourseDetailContent courseId="c-1" />);
      await actor.click(await screen.findByRole('button', { name: 'Enroll' }));

      expect(enrollMock).toHaveBeenCalledWith('c-1');
      expect(await screen.findByText('You are enrolled in this course.')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Enrolled' }).hasAttribute('disabled')).toBe(true);
      expect(screen.getByRole('link', { name: 'Go to my courses' }).getAttribute('href')).toBe(
        '/courses/mine'
      );
    });

    it('shows "Enrolled" right away when the user is already in the course', async () => {
      getMyCoursesMock.mockResolvedValue([{ ...course, enrolledAt: '2026-11-02T10:00:00.000Z' }]);

      render(<CourseDetailContent courseId="c-1" />);

      expect(await screen.findByRole('button', { name: 'Enrolled' })).toBeTruthy();
    });

    it('handles 409 (already enrolled) as information, not as an error', async () => {
      const actor = userEvent.setup();
      enrollMock.mockRejectedValue({ status: 409, code: 'CONFLICT', message: 'dup' });
      errorKindMock.mockReturnValue('already-enrolled');

      render(<CourseDetailContent courseId="c-1" />);
      await actor.click(await screen.findByRole('button', { name: 'Enroll' }));

      expect(await screen.findByText('You are already enrolled in this course.')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Enrolled' })).toBeTruthy();
    });

    it('handles 404 on enroll (course removed meanwhile)', async () => {
      const actor = userEvent.setup();
      enrollMock.mockRejectedValue({ status: 404, code: 'NOT_FOUND', message: 'gone' });
      errorKindMock.mockReturnValue('not-found');

      render(<CourseDetailContent courseId="c-1" />);
      await actor.click(await screen.findByRole('button', { name: 'Enroll' }));

      expect(
        await screen.findByText('This course does not exist or is no longer available.')
      ).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Enroll' })).toBeTruthy();
    });

    it('shows a generic error for other failures and lets the user try again', async () => {
      const actor = userEvent.setup();
      enrollMock.mockRejectedValue({ status: 500, code: 'SERVER', message: 'oops' });

      render(<CourseDetailContent courseId="c-1" />);
      await actor.click(await screen.findByRole('button', { name: 'Enroll' }));

      expect(await screen.findByText('We could not enroll you. Please try again.')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Enroll' }).hasAttribute('disabled')).toBe(false);
    });
  });

  describe('signed out', () => {
    it('opens the login dialog instead of enrolling', async () => {
      const actor = userEvent.setup();

      render(<CourseDetailContent courseId="c-1" />);
      await actor.click(await screen.findByRole('button', { name: 'Enroll' }));

      expect(screen.getByRole('dialog')).toBeTruthy();
      expect(enrollMock).not.toHaveBeenCalled();
    });

    it('finishes the enrollment after the user signs in', async () => {
      const actor = userEvent.setup();
      enrollMock.mockResolvedValue({ enrollmentId: 'e-1' });

      const { rerender } = render(<CourseDetailContent courseId="c-1" />);
      await actor.click(await screen.findByRole('button', { name: 'Enroll' }));
      expect(screen.getByRole('dialog')).toBeTruthy();

      // The user signs in through the dialog: the auth context now has a user.
      setAuth(user);
      rerender(<CourseDetailContent courseId="c-1" />);

      await waitFor(() => expect(enrollMock).toHaveBeenCalledWith('c-1'));
      expect(await screen.findByText('You are enrolled in this course.')).toBeTruthy();
      expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('does not enroll later if the user closed the dialog without signing in', async () => {
      const actor = userEvent.setup();

      const { rerender } = render(<CourseDetailContent courseId="c-1" />);
      await actor.click(await screen.findByRole('button', { name: 'Enroll' }));
      await actor.click(screen.getByRole('button', { name: 'close dialog' }));
      expect(screen.queryByRole('dialog')).toBeNull();

      setAuth(user);
      rerender(<CourseDetailContent courseId="c-1" />);

      await screen.findByRole('button', { name: 'Enroll' });
      expect(enrollMock).not.toHaveBeenCalled();
    });

    it('can open the dialog again after closing it', async () => {
      const actor = userEvent.setup();

      render(<CourseDetailContent courseId="c-1" />);
      await actor.click(await screen.findByRole('button', { name: 'Enroll' }));
      await actor.click(screen.getByRole('button', { name: 'close dialog' }));
      await actor.click(screen.getByRole('button', { name: 'Enroll' }));

      expect(screen.getByRole('dialog')).toBeTruthy();
    });

    it('keeps the enrollment when the "my courses" list was read before it finished', async () => {
      const actor = userEvent.setup();
      let resolveMine: (value: never[]) => void = () => {};
      getMyCoursesMock.mockReturnValue(
        new Promise((resolve) => {
          resolveMine = resolve as (value: never[]) => void;
        })
      );
      enrollMock.mockResolvedValue({ enrollmentId: 'e-1' });
      setAuth(user);

      render(<CourseDetailContent courseId="c-1" />);
      await actor.click(await screen.findByRole('button', { name: 'Enroll' }));
      expect(await screen.findByText('You are enrolled in this course.')).toBeTruthy();

      // The list answers late, and it does not include the course yet.
      resolveMine([]);

      await waitFor(() => expect(getMyCoursesMock).toHaveBeenCalled());
      expect(screen.getByRole('button', { name: 'Enrolled' }).hasAttribute('disabled')).toBe(true);
    });

    it('keeps the button disabled while the session is still being restored', async () => {
      setAuth(null, true);

      render(<CourseDetailContent courseId="c-1" />);

      const button = await screen.findByRole('button', { name: 'Enroll' });
      expect(button.hasAttribute('disabled')).toBe(true);
    });
  });
});
