import { afterEach, describe, expect, it, vi } from 'vitest';

import { coursesService, getCourseErrorKind } from './coursesService';

import type { Course, EnrolledCourse } from './coursesService.types';

function mockFetch(status: number, body: unknown) {
  return vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    statusText: String(status),
    json: async () => body,
  });
}

const course: Course = {
  id: '3f1c1e0e-0000-4000-8000-000000000001',
  title: 'Algorithms 101',
  description: 'Sorting and searching',
  numberOfLessons: 12,
  isActive: true,
  createdAt: '2026-11-01T10:00:00.000Z',
};

const enrolled: EnrolledCourse = {
  id: course.id,
  title: course.title,
  description: course.description,
  numberOfLessons: course.numberOfLessons,
  enrolledAt: '2026-11-02T10:00:00.000Z',
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('coursesService.getCourses', () => {
  it('asks for the first page with the default size', async () => {
    const fetchMock = mockFetch(200, { success: true, data: [], pagination: {} });
    vi.stubGlobal('fetch', fetchMock);

    await coursesService.getCourses();

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/courses?page=1&limit=9&pageSize=9');
    expect(init.method).toBe('GET');
  });

  it('sends page, size, search and order as query parameters', async () => {
    const fetchMock = mockFetch(200, { data: [], meta: {} });
    vi.stubGlobal('fetch', fetchMock);

    await coursesService.getCourses({
      page: 2,
      pageSize: 6,
      search: '  graphs ',
      orderBy: 'title',
    });

    const [url] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/courses?page=2&limit=6&pageSize=6&search=graphs&orderBy=title');
  });

  it('does not send an empty search', async () => {
    const fetchMock = mockFetch(200, { data: [] });
    vi.stubGlobal('fetch', fetchMock);

    await coursesService.getCourses({ search: '   ' });

    const [url] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).not.toContain('search');
  });

  it('reads the legacy pagination ({ pagination: { limit } })', async () => {
    vi.stubGlobal(
      'fetch',
      mockFetch(200, {
        success: true,
        data: [course],
        pagination: { total: 25, page: 2, limit: 10, totalPages: 3 },
      })
    );

    const result = await coursesService.getCourses({ page: 2 });

    expect(result.items).toEqual([course]);
    expect(result.pagination).toEqual({ page: 2, pageSize: 10, total: 25, totalPages: 3 });
  });

  it('reads the ADR-003 pagination ({ meta: { pageSize } })', async () => {
    vi.stubGlobal(
      'fetch',
      mockFetch(200, {
        data: [course],
        meta: { page: 1, pageSize: 9, total: 1, totalPages: 1 },
      })
    );

    const result = await coursesService.getCourses();

    expect(result.pagination).toEqual({ page: 1, pageSize: 9, total: 1, totalPages: 1 });
  });

  it('falls back to the request when the API sends no pagination', async () => {
    vi.stubGlobal('fetch', mockFetch(200, { data: [course, course] }));

    const result = await coursesService.getCourses({ page: 1, pageSize: 9 });

    expect(result.pagination).toEqual({ page: 1, pageSize: 9, total: 2, totalPages: 1 });
  });

  it('returns an empty list when data is not an array', async () => {
    vi.stubGlobal('fetch', mockFetch(200, { data: null }));

    const result = await coursesService.getCourses();

    expect(result.items).toEqual([]);
  });
});

describe('coursesService.getCourseById', () => {
  it('returns the course', async () => {
    const fetchMock = mockFetch(200, { success: true, data: course });
    vi.stubGlobal('fetch', fetchMock);

    await expect(coursesService.getCourseById(course.id)).resolves.toEqual(course);

    const [url] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`/api/courses/${course.id}`);
  });

  it('rejects with the 404 error when the course does not exist', async () => {
    vi.stubGlobal('fetch', mockFetch(404, { success: false, error: 'Course not found' }));

    await expect(coursesService.getCourseById('missing')).rejects.toMatchObject({
      status: 404,
      message: 'Course not found',
    });
  });
});

describe('coursesService.enrollInCourse', () => {
  it('posts to the enroll route and returns the enrollment id', async () => {
    const fetchMock = mockFetch(201, {
      success: true,
      message: 'Successfully enrolled in course',
      data: { enrollmentId: 'e-1' },
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(coursesService.enrollInCourse(course.id)).resolves.toEqual({
      enrollmentId: 'e-1',
    });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`/api/courses/${course.id}/enroll`);
    expect(init.method).toBe('POST');
  });

  it('rejects with the 409 error when the user is already enrolled', async () => {
    vi.stubGlobal('fetch', mockFetch(409, { success: false, error: 'Already enrolled' }));

    const error = await coursesService.enrollInCourse(course.id).catch((e: unknown) => e);

    expect(error).toMatchObject({ status: 409 });
    expect(getCourseErrorKind(error)).toBe('already-enrolled');
  });
});

describe('coursesService.getMyCourses', () => {
  it('returns the enrolled courses', async () => {
    const fetchMock = mockFetch(200, { success: true, data: [enrolled] });
    vi.stubGlobal('fetch', fetchMock);

    await expect(coursesService.getMyCourses()).resolves.toEqual([enrolled]);

    const [url] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/courses/me/courses');
  });

  it('returns an empty list when the user has no courses', async () => {
    vi.stubGlobal('fetch', mockFetch(200, { success: true, data: [] }));

    await expect(coursesService.getMyCourses()).resolves.toEqual([]);
  });
});

describe('getCourseErrorKind', () => {
  const apiError = (status: number) => ({ status, code: 'X', message: 'x' });

  it.each([
    [409, 'already-enrolled'],
    [404, 'not-found'],
    [400, 'not-found'],
    [401, 'unauthenticated'],
    [500, 'unknown'],
    [0, 'unknown'],
  ])('maps status %i to %s', (status, kind) => {
    expect(getCourseErrorKind(apiError(status))).toBe(kind);
  });

  it('returns unknown for something that is not an API error', () => {
    expect(getCourseErrorKind(new Error('boom'))).toBe('unknown');
    expect(getCourseErrorKind(null)).toBe('unknown');
  });
});
