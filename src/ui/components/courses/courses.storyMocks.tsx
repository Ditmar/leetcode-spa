import type { AuthUser } from '../../../services/auth/authService.types';
import type { Course, EnrolledCourse } from '../../../services/courses/coursesService.types';
import type { Decorator } from '@storybook/react';

export const storyCourses: Course[] = [
  {
    id: '11111111-1111-4111-8111-111111111111',
    title: 'Algorithms 101',
    description: 'Sorting, searching and the basics of complexity analysis.',
    numberOfLessons: 12,
  },
  {
    id: '22222222-2222-4222-8222-222222222222',
    title: 'Graph Theory',
    description: 'Traversals, shortest paths and spanning trees explained with examples.',
    numberOfLessons: 8,
  },
  {
    id: '33333333-3333-4333-8333-333333333333',
    title: 'Dynamic Programming',
    description: 'From recursion to tabulation, one pattern at a time.',
    numberOfLessons: 1,
  },
];

export const storyEnrolled: EnrolledCourse[] = storyCourses.slice(0, 2).map((course) => ({
  ...course,
  enrolledAt: '2026-11-02T10:00:00.000Z',
}));

export const storyUser: AuthUser = {
  id: 'u-1',
  username: 'jhoel',
  email: 'jhoel@example.com',
  role: 'user',
};

interface MockOptions {
  /** Signed-in user returned by `/api/auth/me`. Omit for a signed-out visitor. */
  user?: AuthUser;
  courses?: Course[];
  enrolled?: EnrolledCourse[];
  /** Make the course list answer with a 500. */
  failList?: boolean;
  /** Make "enroll" answer with this status (default 201). */
  enrollStatus?: number;
}

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

/** Storybook decorator: answers the `/api/*` calls of the courses pages with fake data. */
export function withCoursesApi(options: MockOptions = {}): Decorator {
  const courses = options.courses ?? storyCourses;
  const enrolled = options.enrolled ?? [];

  return (Story) => {
    const realFetch = window.fetch.bind(window);

    window.fetch = async (input, init) => {
      const url = new URL(
        typeof input === 'string' ? input : (input as Request).url,
        location.href
      );
      const method = (init?.method ?? 'GET').toUpperCase();
      const path = url.pathname;

      if (path === '/api/auth/me') {
        return options.user
          ? json(200, { user: options.user })
          : json(401, { code: 'UNAUTHORIZED', message: 'No session' });
      }
      if (path === '/api/courses/me/courses') return json(200, { success: true, data: enrolled });
      if (path.endsWith('/enroll') && method === 'POST') {
        const status = options.enrollStatus ?? 201;
        return status === 201
          ? json(201, { success: true, data: { enrollmentId: 'e-1' } })
          : json(status, { success: false, error: 'Could not enroll' });
      }
      if (path === '/api/courses') {
        if (options.failList) return json(500, { success: false, error: 'Internal server error' });
        const search = url.searchParams.get('search')?.toLowerCase() ?? '';
        const items = courses.filter((course) => course.title.toLowerCase().includes(search));
        return json(200, {
          success: true,
          data: items,
          pagination: { total: items.length, page: 1, limit: 9, totalPages: 1 },
        });
      }
      const detail = path.match(/^\/api\/courses\/([^/]+)$/);
      if (detail) {
        const found = courses.find((course) => course.id === detail[1]);
        return found
          ? json(200, { success: true, data: found })
          : json(404, { success: false, error: 'Course not found' });
      }
      return realFetch(input, init);
    };

    return <Story />;
  };
}
