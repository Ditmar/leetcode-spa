import '@testing-library/jest-dom/vitest';

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import authService from '../../../services/auth/authService.active';
import { discussService } from '../../../services/discuss/discussService';

import PostDetail from './PostDetail';

import type { DiscussComment, DiscussPost } from '../../../services/discuss/discussService.types';

vi.mock('../../../services/auth/authService.active', () => ({
  default: { hydrateFromServer: vi.fn() },
}));

vi.mock('../../../services/discuss/discussService', () => ({
  discussService: {
    getPost: vi.fn(),
    getComments: vi.fn(),
    createComment: vi.fn(),
    updatePost: vi.fn(),
    deletePost: vi.fn(),
    updateComment: vi.fn(),
    deleteComment: vi.fn(),
    votePost: vi.fn(),
    voteComment: vi.fn(),
    removePostVote: vi.fn(),
    removeCommentVote: vi.fn(),
  },
}));

const author = { id: 'u1', username: 'john' };

const post: DiscussPost = {
  id: 'p1',
  title: '<img src=x onerror=alert(1)> Evil title',
  body: '<script>alert("xss")</script>\n\n**bold** text',
  author,
  score: 1,
  commentCount: 1,
  createdAt: '2026-12-01T10:00:00.000Z',
};

const comment: DiscussComment = {
  id: 'c1',
  postId: 'p1',
  body: '<b onclick="alert(1)">hello</b>',
  author: { id: 'u2', username: 'ana' },
  score: 0,
  createdAt: '2026-12-01T11:00:00.000Z',
};

const meta = { page: 1, pageSize: 20, total: 1, totalPages: 1 };

const loggedInSession = {
  user: { ...author, email: 'john@example.com', role: 'user' as const },
  expiresAt: Date.now() + 3_600_000,
};

describe('PostDetail', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(discussService.getPost).mockResolvedValue(post);
    vi.mocked(discussService.getComments).mockResolvedValue({ items: [comment], meta });
    vi.mocked(authService.hydrateFromServer).mockResolvedValue(null);
  });

  it('shows HTML and script tags as plain text', async () => {
    const { container } = render(<PostDetail postId="p1" />);

    expect(
      await screen.findByText(/<img src=x onerror=alert\(1\)> Evil title/)
    ).toBeInTheDocument();
    expect(screen.getByText('<script>alert("xss")</script>')).toBeInTheDocument();
    expect(screen.getByText('<b onclick="alert(1)">hello</b>')).toBeInTheDocument();

    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('b')).toBeNull();
  });

  it('asks to log in when there is no session', async () => {
    render(<PostDetail postId="p1" />);

    expect(await screen.findByText('Log in to comment')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument();
  });

  it('lets a logged user write a comment', async () => {
    const user = userEvent.setup();
    vi.mocked(authService.hydrateFromServer).mockResolvedValue(loggedInSession);
    vi.mocked(discussService.createComment).mockResolvedValue({ ...comment, id: 'c2' });

    render(<PostDetail postId="p1" />);

    await user.type(await screen.findByLabelText(/Write in Markdown/), 'My first comment');
    await user.click(screen.getByRole('button', { name: 'Comment' }));

    await waitFor(() =>
      expect(discussService.createComment).toHaveBeenCalledWith('p1', { body: 'My first comment' })
    );
  });

  it('shows Edit and Delete only on the own post', async () => {
    vi.mocked(authService.hydrateFromServer).mockResolvedValue(loggedInSession);

    render(<PostDetail postId="p1" />);

    // one Edit/Delete pair: the post is John's, the comment is Ana's
    expect(await screen.findAllByRole('button', { name: 'Edit' })).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: 'Delete' })).toHaveLength(1);
  });

  it('removes the vote with a DELETE call when the same button is clicked again', async () => {
    const user = userEvent.setup();
    vi.mocked(authService.hydrateFromServer).mockResolvedValue(loggedInSession);
    vi.mocked(discussService.getPost).mockResolvedValue({ ...post, score: 5, userVote: 1 });
    vi.mocked(discussService.removePostVote).mockResolvedValue(undefined);

    render(<PostDetail postId="p1" />);

    await user.click(await screen.findByRole('button', { name: 'Upvote post' }));

    await waitFor(() => expect(discussService.removePostVote).toHaveBeenCalledWith('p1'));
    expect(discussService.votePost).not.toHaveBeenCalled();
    expect(await screen.findByLabelText('Score of post')).toHaveTextContent('4');
  });

  it('shows the error message when the post cannot be loaded', async () => {
    vi.mocked(discussService.getPost).mockRejectedValue({
      status: 404,
      code: 'NOT_FOUND',
      message: 'Post not found',
    });

    render(<PostDetail postId="p1" />);

    expect(await screen.findByText('Post not found')).toBeInTheDocument();
  });
});
