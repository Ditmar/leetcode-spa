import { apiClient } from '../api/apiClient';

import type {
  DiscussComment,
  DiscussCommentInput,
  DiscussPageResult,
  DiscussPost,
  DiscussPostInput,
  DiscussSort,
} from './discussService.types';

const ROOT = '/discuss/posts';

function queryString(params: Record<string, string | number | undefined>): string {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) query.set(key, String(value));
  });
  const value = query.toString();
  return value ? `?${value}` : '';
}

export const discussService = {
  async getPosts(
    options: { page?: number; pageSize?: number; sort?: DiscussSort; problemId?: number } = {}
  ) {
    const response = await apiClient.get<DiscussPageResult<DiscussPost>>(
      `${ROOT}${queryString({ page: options.page ?? 1, pageSize: options.pageSize ?? 10, sort: options.sort ?? 'new', problemId: options.problemId })}`
    );
    return { ...response.data, meta: response.data.meta ?? response.meta };
  },
  async getPost(id: string | number) {
    const response = await apiClient.get<DiscussPost>(`${ROOT}/${encodeURIComponent(id)}`);
    return response.data;
  },
  async getComments(postId: string | number, page = 1) {
    const response = await apiClient.get<DiscussPageResult<DiscussComment>>(
      `${ROOT}/${encodeURIComponent(postId)}/comments${queryString({ page, pageSize: 20 })}`
    );
    return { ...response.data, meta: response.data.meta ?? response.meta };
  },
  async createPost(input: DiscussPostInput) {
    const response = await apiClient.post<DiscussPost>(ROOT, input);
    return response.data;
  },
  async updatePost(id: string | number, input: DiscussPostInput) {
    const response = await apiClient.patch<DiscussPost>(`${ROOT}/${encodeURIComponent(id)}`, input);
    return response.data;
  },
  async deletePost(id: string | number) {
    await apiClient.delete(`${ROOT}/${encodeURIComponent(id)}`);
  },
  async createComment(postId: string | number, input: DiscussCommentInput) {
    const response = await apiClient.post<DiscussComment>(
      `${ROOT}/${encodeURIComponent(postId)}/comments`,
      input
    );
    return response.data;
  },
  async updateComment(postId: string | number, id: string | number, input: DiscussCommentInput) {
    const response = await apiClient.patch<DiscussComment>(
      `${ROOT}/${encodeURIComponent(postId)}/comments/${encodeURIComponent(id)}`,
      input
    );
    return response.data;
  },
  async deleteComment(postId: string | number, id: string | number) {
    await apiClient.delete(
      `${ROOT}/${encodeURIComponent(postId)}/comments/${encodeURIComponent(id)}`
    );
  },
  async vote(target: 'posts' | 'comments', id: string | number, value: -1 | 0 | 1) {
    const response = await apiClient.put<{ score: number; userVote: -1 | 0 | 1 }>(
      `/discuss/${target}/${encodeURIComponent(id)}/vote`,
      { value }
    );
    return response.data;
  },
};

export type * from './discussService.types';
