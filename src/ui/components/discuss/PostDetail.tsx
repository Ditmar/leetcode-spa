import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Pagination from '@mui/material/Pagination';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useCallback, useEffect, useState } from 'react';

import { discussService } from '../../../services/discuss/discussService';
import SafeMarkdown from '../common/SafeMarkdown';

import { canManage, formatDate, getErrorMessage, isOwner } from './discussUtils';
import MarkdownEditor from './MarkdownEditor';
import { useCurrentUser } from './useCurrentUser';
import VoteControl from './VoteControl';

import type {
  DiscussComment,
  DiscussId,
  DiscussList,
  DiscussPost,
  VoteValue,
} from '../../../services/discuss/discussService.types';

interface PostDetailProps {
  postId: DiscussId;
}

export default function PostDetail({ postId }: PostDetailProps) {
  const { user } = useCurrentUser();
  const [post, setPost] = useState<DiscussPost | null>(null);
  const [comments, setComments] = useState<DiscussList<DiscussComment> | null>(null);
  const [commentsPage, setCommentsPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [isEditingPost, setIsEditingPost] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState<DiscussId | null>(null);

  const loadComments = useCallback(
    async (page: number) => {
      setComments(await discussService.getComments(postId, page));
    },
    [postId]
  );

  useEffect(() => {
    let isActive = true;

    setIsLoading(true);
    setError('');

    Promise.all([discussService.getPost(postId), discussService.getComments(postId, commentsPage)])
      .then(([loadedPost, loadedComments]) => {
        if (!isActive) return;
        setPost(loadedPost);
        setComments(loadedComments);
      })
      .catch((caught) => {
        if (isActive) setError(getErrorMessage(caught, 'Could not load this post.'));
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [postId, commentsPage]);

  async function runAction(action: () => Promise<void>, fallback: string) {
    setActionError('');
    try {
      await action();
    } catch (caught) {
      setActionError(getErrorMessage(caught, fallback));
    }
  }

  async function handleEditPost({ title, body }: { title: string; body: string }) {
    if (!post) return;
    const updated = await discussService.updatePost(post.id, { title, body });
    setPost({ ...post, ...updated });
    setIsEditingPost(false);
  }

  function handleDeletePost() {
    if (!post || !window.confirm('Delete this post?')) return;
    void runAction(async () => {
      await discussService.deletePost(post.id);
      window.location.href = '/discuss';
    }, 'Could not delete the post.');
  }

  function handleVotePost(value: VoteValue) {
    if (!post) return;
    void runAction(async () => {
      if (value === 0) {
        await discussService.removePostVote(post.id);
        setPost({ ...post, score: post.score - (post.userVote ?? 0), userVote: 0 });
        return;
      }

      const result = await discussService.votePost(post.id, value);
      setPost({ ...post, score: result.score, userVote: result.userVote });
    }, 'Could not save your vote.');
  }

  async function handleCreateComment({ body }: { body: string }) {
    await discussService.createComment(postId, { body });
    await loadComments(commentsPage);
    setPost((current) =>
      current ? { ...current, commentCount: current.commentCount + 1 } : current
    );
  }

  async function handleEditComment(comment: DiscussComment, { body }: { body: string }) {
    const updated = await discussService.updateComment(comment.id, { body });
    setComments((current) =>
      current
        ? {
            ...current,
            items: current.items.map((item) =>
              item.id === comment.id ? { ...item, ...updated } : item
            ),
          }
        : current
    );
    setEditingCommentId(null);
  }

  function handleDeleteComment(comment: DiscussComment) {
    if (!window.confirm('Delete this comment?')) return;
    void runAction(async () => {
      await discussService.deleteComment(comment.id);
      await loadComments(commentsPage);
      setPost((current) =>
        current ? { ...current, commentCount: Math.max(0, current.commentCount - 1) } : current
      );
    }, 'Could not delete the comment.');
  }

  function updateComment(id: DiscussId, changes: Partial<DiscussComment>) {
    setComments((current) =>
      current
        ? {
            ...current,
            items: current.items.map((item) => (item.id === id ? { ...item, ...changes } : item)),
          }
        : current
    );
  }

  function handleVoteComment(comment: DiscussComment, value: VoteValue) {
    void runAction(async () => {
      if (value === 0) {
        await discussService.removeCommentVote(comment.id);
        updateComment(comment.id, {
          score: comment.score - (comment.userVote ?? 0),
          userVote: 0,
        });
        return;
      }

      const result = await discussService.voteComment(comment.id, value);
      updateComment(comment.id, { score: result.score, userVote: result.userVote });
    }, 'Could not save your vote.');
  }

  if (isLoading && !post) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress aria-label="Loading post" />
      </Box>
    );
  }

  if (error || !post) {
    return (
      <Box>
        <Alert severity="error">{error || 'Post not found.'}</Alert>
        <Button href="/discuss" sx={{ mt: 2 }}>
          Back to discussions
        </Button>
      </Box>
    );
  }

  const commentItems = comments?.items ?? [];

  return (
    <Box>
      <Button href="/discuss" size="small" sx={{ mb: 1 }}>
        ← Back to discussions
      </Button>

      {actionError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {actionError}
        </Alert>
      )}

      <Paper variant="outlined" sx={{ p: 2.5 }}>
        {isEditingPost ? (
          <MarkdownEditor
            showTitle
            submitLabel="Save changes"
            initialTitle={post.title}
            initialBody={post.body}
            onSubmit={handleEditPost}
            onCancel={() => setIsEditingPost(false)}
          />
        ) : (
          <>
            <Typography variant="h5" component="h1" sx={{ fontWeight: 700 }}>
              {post.title}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {post.author.username} · {formatDate(post.createdAt)}
              {post.updatedAt && post.updatedAt !== post.createdAt ? ' · edited' : ''}
            </Typography>

            <SafeMarkdown content={post.body} />

            <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 2 }}>
              <VoteControl
                label="post"
                score={post.score}
                userVote={post.userVote}
                disabled={!user}
                onVote={handleVotePost}
              />
              {isOwner(user, post.author) && (
                <Button size="small" onClick={() => setIsEditingPost(true)}>
                  Edit
                </Button>
              )}
              {canManage(user, post.author) && (
                <Button size="small" color="error" onClick={handleDeletePost}>
                  Delete
                </Button>
              )}
            </Stack>
          </>
        )}
      </Paper>

      <Typography variant="h6" component="h2" sx={{ mt: 4, mb: 1.5, fontWeight: 700 }}>
        Comments ({post.commentCount})
      </Typography>

      {user ? (
        <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
          <MarkdownEditor submitLabel="Comment" onSubmit={handleCreateComment} />
        </Paper>
      ) : (
        <Button href="/login" sx={{ mb: 2 }}>
          Log in to comment
        </Button>
      )}

      <Stack spacing={1.5} divider={<Divider flexItem />}>
        {commentItems.length === 0 && (
          <Typography color="text.secondary">No comments yet.</Typography>
        )}

        {commentItems.map((comment) => (
          <Box key={comment.id} data-testid="comment">
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
              {comment.author.username} · {formatDate(comment.createdAt)}
            </Typography>

            {editingCommentId === comment.id ? (
              <MarkdownEditor
                submitLabel="Save changes"
                initialBody={comment.body}
                onSubmit={(values) => handleEditComment(comment, values)}
                onCancel={() => setEditingCommentId(null)}
              />
            ) : (
              <>
                <SafeMarkdown content={comment.body} />
                <Stack direction="row" alignItems="center" spacing={1}>
                  <VoteControl
                    label="comment"
                    score={comment.score}
                    userVote={comment.userVote}
                    disabled={!user}
                    onVote={(value) => handleVoteComment(comment, value)}
                  />
                  {isOwner(user, comment.author) && (
                    <Button size="small" onClick={() => setEditingCommentId(comment.id)}>
                      Edit
                    </Button>
                  )}
                  {canManage(user, comment.author) && (
                    <Button size="small" color="error" onClick={() => handleDeleteComment(comment)}>
                      Delete
                    </Button>
                  )}
                </Stack>
              </>
            )}
          </Box>
        ))}
      </Stack>

      {comments && comments.meta.totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
          <Pagination
            count={comments.meta.totalPages}
            page={commentsPage}
            onChange={(_event, value) => setCommentsPage(value)}
          />
        </Box>
      )}
    </Box>
  );
}
