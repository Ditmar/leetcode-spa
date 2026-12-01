import { apiClient, isApiError } from '../api/apiClient';

import type {
  Course,
  CourseErrorKind,
  CourseListParams,
  CoursePagination,
  CoursesPage,
  EnrolledCourse,
  EnrollmentResult,
} from './coursesService.types';
import type { RequestConfig } from '../api/apiClient';

const COURSES_PATH = '/courses';
/**
 * "My courses" route. Today the API serves it as `/courses/me/courses`; API-013 plans to
 * rename it (for example `/users/me/courses`). Change it here only when that lands.
 */
const MY_COURSES_PATH = `${COURSES_PATH}/me/courses`;

export const DEFAULT_COURSES_PAGE_SIZE = 9;

type Body = Record<string, unknown>;

function asBody(value: unknown): Body {
  return typeof value === 'object' && value !== null ? (value as Body) : {};
}

function numberOr(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

/**
 * The API answers lists in two shapes while API-042 is in progress: the legacy
 * `{ data, pagination: { page, limit, total, totalPages } }` and the ADR-003
 * `{ data, meta: { page, pageSize, total, totalPages } }`. Accept both (SPA-013 removes
 * the legacy one later).
 */
function readPagination(body: Body, itemCount: number, requested: CourseListParams) {
  const source = asBody(body.meta ?? body.pagination);
  const pageSize = numberOr(
    source.pageSize ?? source.limit,
    requested.pageSize ?? DEFAULT_COURSES_PAGE_SIZE
  );
  const total = numberOr(source.total, itemCount);

  const pagination: CoursePagination = {
    page: numberOr(source.page, requested.page ?? 1),
    pageSize,
    total,
    totalPages: numberOr(source.totalPages, Math.max(1, Math.ceil(total / pageSize))),
  };
  return pagination;
}

function buildListQuery(params: CourseListParams): string {
  const searchParams = new URLSearchParams();
  const page = Math.max(1, Math.floor(params.page ?? 1));
  const pageSize = Math.max(1, Math.floor(params.pageSize ?? DEFAULT_COURSES_PAGE_SIZE));

  searchParams.set('page', String(page));
  // `limit` is what the API reads today, `pageSize` is the ADR-003 name (API-042).
  searchParams.set('limit', String(pageSize));
  searchParams.set('pageSize', String(pageSize));

  const search = params.search?.trim();
  if (search) searchParams.set('search', search);
  if (params.orderBy) searchParams.set('orderBy', params.orderBy);

  return `?${searchParams.toString()}`;
}

function coursePath(id: string, suffix = ''): string {
  return `${COURSES_PATH}/${encodeURIComponent(id)}${suffix}`;
}

export async function getCourses(
  params: CourseListParams = {},
  config?: RequestConfig
): Promise<CoursesPage> {
  const response = await apiClient.get<Course[]>(
    `${COURSES_PATH}${buildListQuery(params)}`,
    config
  );
  const body = asBody(response);
  const items = Array.isArray(body.data) ? (body.data as Course[]) : [];

  return { items, pagination: readPagination(body, items.length, params) };
}

export async function getCourseById(id: string, config?: RequestConfig): Promise<Course> {
  const response = await apiClient.get<Course>(coursePath(id), config);
  return response.data;
}

/** Needs a session. `409` means already enrolled, `404` a missing or inactive course. */
export async function enrollInCourse(
  id: string,
  config?: RequestConfig
): Promise<EnrollmentResult> {
  const response = await apiClient.post<EnrollmentResult>(
    coursePath(id, '/enroll'),
    undefined,
    config
  );
  return response.data;
}

/** Needs a session. */
export async function getMyCourses(config?: RequestConfig): Promise<EnrolledCourse[]> {
  const response = await apiClient.get<EnrolledCourse[]>(MY_COURSES_PATH, config);
  return Array.isArray(response.data) ? response.data : [];
}

export function getCourseErrorKind(error: unknown): CourseErrorKind {
  if (!isApiError(error)) return 'unknown';
  if (error.status === 409) return 'already-enrolled';
  if (error.status === 404 || error.status === 400) return 'not-found';
  if (error.status === 401) return 'unauthenticated';
  return 'unknown';
}

export const coursesService = {
  getCourses,
  getCourseById,
  enrollInCourse,
  getMyCourses,
  getCourseErrorKind,
};

export type {
  Course,
  CourseErrorKind,
  CourseListParams,
  CourseOrderBy,
  CoursePagination,
  CoursesPage,
  EnrolledCourse,
  EnrollmentResult,
} from './coursesService.types';
