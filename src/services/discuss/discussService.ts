import { apiClient } from '../api/apiClient';

import type {
  DiscussComment,
  DiscussCommentInput,
  DiscussId,
  DiscussList,
  DiscussPost,
  DiscussPostInput,
  DiscussPostsQuery,
  DiscussVoteResult,
  VoteDirection,
} from './discussService.types';
import type { ApiResponse } from '../api/apiClient';

export const DEFAULT_PAGE_SIZE = 10;
export const COMMENTS_PAGE_SIZE = 20;

type QueryParams = Record<string, string | number | undefined>;

function buildQueryString(params: QueryParams): string {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) {
      searchParams.set(key, String(value));
    }
  });

  const query = searchParams.toString();

  return query ? `?${query}` : '';
}

function pickNumber(meta: Record<string, unknown>, keys: string[], fallback: number): number {
  for (const key of keys) {
    const value = meta[key];
    if (typeof value === 'number' && Number.isFinite(value)) return value;
  }
  return fallback;
}

// ADR-003 says: `data` is the list and `meta` has page, pageSize, total, totalPages.
// The old names (currentPage, perPage, totalCount, pageCount) are also accepted
// while the API migration (API-042) is not finished.
function normalizeList<T>(
  response: ApiResponse<T[]>,
  fallbackPage: number,
  fallbackPageSize: number
): DiscussList<T> {
  const items = Array.isArray(response.data) ? response.data : [];
  const meta = (response.meta ?? {}) as Record<string, unknown>;

  const page = pickNumber(meta, ['page', 'currentPage'], fallbackPage);
  const pageSize = pickNumber(meta, ['pageSize', 'perPage'], fallbackPageSize);
  const total = pickNumber(meta, ['total', 'totalCount'], items.length);
  const totalPages = pickNumber(
    meta,
    ['totalPages', 'pageCount'],
    Math.max(1, Math.ceil(total / pageSize))
  );

  return { items, meta: { page, pageSize, total, totalPages } };
}

function segment(id: DiscussId): string {
  return encodeURIComponent(String(id));
}

export const discussService = {
  async getPosts(query: DiscussPostsQuery = {}): Promise<DiscussList<DiscussPost>> {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? DEFAULT_PAGE_SIZE;
    const response = await apiClient.get<DiscussPost[]>(
      `/discuss/posts${buildQueryString({
        page,
        pageSize,
        sort: query.sort ?? 'new',
        problemId: query.problemId,
      })}`
    );

    return normalizeList(response, page, pageSize);
  },

  async getPost(id: DiscussId): Promise<DiscussPost> {
    const response = await apiClient.get<DiscussPost>(`/discuss/posts/${segment(id)}`);
    return response.data;
  },

  async createPost(input: DiscussPostInput): Promise<DiscussPost> {
    const response = await apiClient.post<DiscussPost>('/discuss/posts', input);
    return response.data;
  },

  async updatePost(id: DiscussId, input: DiscussPostInput): Promise<DiscussPost> {
    const response = await apiClient.patch<DiscussPost>(`/discuss/posts/${segment(id)}`, input);
    return response.data;
  },

  async deletePost(id: DiscussId): Promise<void> {
    await apiClient.delete(`/discuss/posts/${segment(id)}`);
  },

  async getComments(postId: DiscussId, page = 1): Promise<DiscussList<DiscussComment>> {
    const response = await apiClient.get<DiscussComment[]>(
      `/discuss/posts/${segment(postId)}/comments${buildQueryString({
        page,
        pageSize: COMMENTS_PAGE_SIZE,
      })}`
    );

    return normalizeList(response, page, COMMENTS_PAGE_SIZE);
  },

  async createComment(postId: DiscussId, input: DiscussCommentInput): Promise<DiscussComment> {
    const response = await apiClient.post<DiscussComment>(
      `/discuss/posts/${segment(postId)}/comments`,
      input
    );
    return response.data;
  },

  async updateComment(id: DiscussId, input: DiscussCommentInput): Promise<DiscussComment> {
    const response = await apiClient.patch<DiscussComment>(
      `/discuss/comments/${segment(id)}`,
      input
    );
    return response.data;
  },

  async deleteComment(id: DiscussId): Promise<void> {
    await apiClient.delete(`/discuss/comments/${segment(id)}`);
  },

  async votePost(id: DiscussId, value: VoteDirection): Promise<DiscussVoteResult> {
    const response = await apiClient.put<DiscussVoteResult>(`/discuss/posts/${segment(id)}/vote`, {
      value,
    });
    return response.data;
  },

  async removePostVote(id: DiscussId): Promise<void> {
    await apiClient.delete(`/discuss/posts/${segment(id)}/vote`);
  },

  async voteComment(id: DiscussId, value: VoteDirection): Promise<DiscussVoteResult> {
    const response = await apiClient.put<DiscussVoteResult>(
      `/discuss/comments/${segment(id)}/vote`,
      { value }
    );
    return response.data;
  },

  async removeCommentVote(id: DiscussId): Promise<void> {
    await apiClient.delete(`/discuss/comments/${segment(id)}/vote`);
  },
};
