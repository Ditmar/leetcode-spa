export type CourseOrderBy = 'createdAt' | 'title' | 'numberOfLessons';

export interface Course {
  id: string;
  title: string;
  description: string;
  numberOfLessons: number;
  isActive?: boolean;
  createdAt?: string;
}

/** A course the signed-in user is enrolled in (`GET` "my courses"). */
export interface EnrolledCourse {
  id: string;
  title: string;
  description: string;
  numberOfLessons: number;
  enrolledAt: string | null;
}

export interface CourseListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  orderBy?: CourseOrderBy;
}

export interface CoursePagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface CoursesPage {
  items: Course[];
  pagination: CoursePagination;
}

export interface EnrollmentResult {
  enrollmentId: string;
}

/**
 * What went wrong when enrolling, so the UI can show the right message:
 * - `already-enrolled`: `409`, the user is already in the course.
 * - `not-found`: `404` (or `400` for a malformed id), the course is missing or inactive.
 * - `unauthenticated`: `401`, the user has to sign in first.
 * - `unknown`: anything else (network, `5xx`).
 */
export type CourseErrorKind = 'already-enrolled' | 'not-found' | 'unauthenticated' | 'unknown';
