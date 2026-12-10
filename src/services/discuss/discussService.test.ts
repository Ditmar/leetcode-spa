import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '../api/apiClient';

import { discussService } from './discussService';

import type { DiscussPost } from './discussService.types';

vi.mock('../api/apiClient', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

const mockedGet = vi.mocked(apiClient.get);
const mockedPost = vi.mocked(apiClient.post);
const mockedPut = vi.mocked(apiClient.put);
const mockedPatch = vi.mocked(apiClient.patch);
const mockedDelete = vi.mocked(apiClient.delete);

const post: DiscussPost = {
  id: 'p1',
  title: 'How do I solve Two Sum?',
  body: 'Use a **hash map**.',
  author: { id: 'u1', username: 'john' },
  score: 3,
  commentCount: 2,
  createdAt: '2026-12-01T10:00:00.000Z',
};

describe('discussService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('gets posts with page, pageSize and sort, and reads the ADR-003 meta', async () => {
    mockedGet.mockResolvedValue({
      data: [post],
      meta: { page: 2, pageSize: 10, total: 25, totalPages: 3 },
    } as never);

    const result = await discussService.getPosts({ page: 2, sort: 'top' });

    expect(mockedGet).toHaveBeenCalledWith('/discuss/posts?page=2&pageSize=10&sort=top');
    expect(result.items).toEqual([post]);
    expect(result.meta).toEqual({ page: 2, pageSize: 10, total: 25, totalPages: 3 });
  });

  it('filters posts by problem and defaults to the newest first', async () => {
    mockedGet.mockResolvedValue({ data: [] } as never);

    const result = await discussService.getPosts({ problemId: 7 });

    expect(mockedGet).toHaveBeenCalledWith(
      '/discuss/posts?page=1&pageSize=10&sort=new&problemId=7'
    );
    expect(result.meta).toEqual({ page: 1, pageSize: 10, total: 0, totalPages: 1 });
  });

  it('accepts the old meta names (currentPage, perPage, totalCount, pageCount)', async () => {
    mockedGet.mockResolvedValue({
      data: [post],
      meta: { currentPage: 1, perPage: 10, totalCount: 11, pageCount: 2 },
    } as never);

    const result = await discussService.getPosts();

    expect(result.meta).toEqual({ page: 1, pageSize: 10, total: 11, totalPages: 2 });
  });

  it('gets one post and encodes the id', async () => {
    mockedGet.mockResolvedValue({ data: post } as never);

    await expect(discussService.getPost('a/b')).resolves.toEqual(post);
    expect(mockedGet).toHaveBeenCalledWith('/discuss/posts/a%2Fb');
  });

  it('creates, updates and deletes a post', async () => {
    mockedPost.mockResolvedValue({ data: post } as never);
    mockedPatch.mockResolvedValue({ data: post } as never);
    mockedDelete.mockResolvedValue({ data: undefined } as never);

    await discussService.createPost({ title: 'T', body: 'B', problemId: 1 });
    await discussService.updatePost('p1', { title: 'T2', body: 'B2' });
    await discussService.deletePost('p1');

    expect(mockedPost).toHaveBeenCalledWith('/discuss/posts', {
      title: 'T',
      body: 'B',
      problemId: 1,
    });
    expect(mockedPatch).toHaveBeenCalledWith('/discuss/posts/p1', { title: 'T2', body: 'B2' });
    expect(mockedDelete).toHaveBeenCalledWith('/discuss/posts/p1');
  });

  it('gets, creates, updates and deletes comments', async () => {
    mockedGet.mockResolvedValue({
      data: [],
      meta: { page: 1, pageSize: 20, total: 0, totalPages: 1 },
    } as never);
    mockedPost.mockResolvedValue({ data: {} } as never);
    mockedPatch.mockResolvedValue({ data: {} } as never);
    mockedDelete.mockResolvedValue({ data: undefined } as never);

    await discussService.getComments('p1', 2);
    await discussService.createComment('p1', { body: 'Nice' });
    await discussService.updateComment('c1', { body: 'Nicer' });
    await discussService.deleteComment('c1');

    expect(mockedGet).toHaveBeenCalledWith('/discuss/posts/p1/comments?page=2&pageSize=20');
    expect(mockedPost).toHaveBeenCalledWith('/discuss/posts/p1/comments', { body: 'Nice' });
    expect(mockedPatch).toHaveBeenCalledWith('/discuss/comments/c1', { body: 'Nicer' });
    expect(mockedDelete).toHaveBeenCalledWith('/discuss/comments/c1');
  });

  it('votes on posts and comments', async () => {
    mockedPut.mockResolvedValue({ data: { score: 4, userVote: 1 } } as never);

    await expect(discussService.votePost('p1', 1)).resolves.toEqual({ score: 4, userVote: 1 });
    await discussService.voteComment('c1', -1);

    expect(mockedPut).toHaveBeenCalledWith('/discuss/posts/p1/vote', { value: 1 });
    expect(mockedPut).toHaveBeenCalledWith('/discuss/comments/c1/vote', { value: -1 });
  });

  it('removes a vote with DELETE, because the API does not accept value 0', async () => {
    mockedDelete.mockResolvedValue({ data: undefined } as never);

    await discussService.removePostVote('p1');
    await discussService.removeCommentVote('c1');

    expect(mockedDelete).toHaveBeenCalledWith('/discuss/posts/p1/vote');
    expect(mockedDelete).toHaveBeenCalledWith('/discuss/comments/c1/vote');
    expect(mockedPut).not.toHaveBeenCalled();
  });

  it('lets API errors reach the caller', async () => {
    const error = { status: 403, code: 'FORBIDDEN', message: 'Not your post' };
    mockedPatch.mockRejectedValue(error);

    await expect(discussService.updatePost('p1', { title: 'T', body: 'B' })).rejects.toEqual(error);
  });
});
