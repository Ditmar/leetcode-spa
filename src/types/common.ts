export type UUID = string;

export type IsoDateTimeString = string;

export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const EXPLORE_LEVELS = ['beginner', 'intermediate', 'advanced'] as const;
export type ExploreLevel = (typeof EXPLORE_LEVELS)[number];

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}
