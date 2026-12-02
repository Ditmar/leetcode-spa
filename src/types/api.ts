import type { PaginationMeta } from './common';

export interface ApiResponse<T> {
  data: T;
  meta?: PaginationMeta;
}

export interface ApiError {
  message: string;
  code: string;
  status: number;
  details?: unknown;
}

export interface RequestConfig {
  headers?: Record<string, string>;
  signal?: AbortSignal;
  credentials?: RequestCredentials;
  timeoutMs?: number;
}
