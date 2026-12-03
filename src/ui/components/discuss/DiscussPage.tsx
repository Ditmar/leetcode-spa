import AddCommentOutlinedIcon from '@mui/icons-material/AddCommentOutlined';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useCallback, useEffect, useState } from 'react';

import authService from '../../../services/auth/authService.active';
import { discussService } from '../../../services/discuss/discussService';
import SafeMarkdown from '../common/SafeMarkdown';

import type { AuthUser } from '../../../services/auth/authService.types';
import type {
  DiscussComment,
  DiscussPost,
  DiscussSort,
} from '../../../services/discuss/discussService.types';
import type { FormEvent } from 'react';

const PAGE_SIZE = 10;
const cardSx = { bgcolor: 'var(--card)', borderColor: 'var(--border)', borderRadius: 2 };

function sameUser(a: AuthUser | null, b: { id: string | number }) {
  return a !== null && String(a.id) === String(b.id);
}

function safeDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Recently' : date.toLocaleString();
}

interface EditorProps {
  title?: string;
  body?: string;
  showTitle?: boolean;
  submitLabel: string;
  onCancel?: () => void;
  onSubmit: (title: string, body: string) => Promise<void>;
}

function MarkdownEditor({
  title = '',
  body = '',
  showTitle = false,
  submitLabel,
  onCancel,
  onSubmit,
}: EditorProps) {
  const [draftTitle, setDraftTitle] = useState(title);
  const [draftBody, setDraftBody] = useState(body);
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setSubmitError('');
    try {
      await onSubmit(draftTitle, draftBody);
      setDraftTitle('');
      setDraftBody('');
    } catch (caught) {
      setSubmitError(
        caught instanceof Error ? caught.message : 'Could not save your contribution.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Box component="form" onSubmit={submit}>
      {showTitle && (
        <TextField
          fullWidth
          required
          label="Title"
          value={draftTitle}
          onChange={(event) => setDraftTitle(event.target.value)}
          inputProps={{ maxLength: 160 }}
          sx={{ mb: 1.5 }}
        />
      )}
      <TextField
        fullWidth
        required
        multiline
        minRows={4}
        label="Write in Markdown"
        value={draftBody}
        onChange={(event) => setDraftBody(event.target.value)}
        inputProps={{ maxLength: 10000 }}
      />
      {submitError && (
        <Typography role="alert" color="error" sx={{ mt: 1 }}>
          {submitError}
        </Typography>
      )}
      {preview && (
        <Card variant="outlined" sx={{ ...cardSx, mt: 1.5 }}>
          <CardContent>
            <Typography variant="overline">Preview</Typography>
            <SafeMarkdown content={draftBody} />
          </CardContent>
        </Card>
      )}
      <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
        <Button type="button" onClick={() => setPreview(!preview)}>
          {preview ? 'Edit' : 'Preview'}
        </Button>
        {onCancel && (
          <Button type="button" color="inherit" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          variant="contained"
          disabled={saving || !draftBody.trim() || (showTitle && !draftTitle.trim())}
        >
          {saving ? 'Saving…' : submitLabel}
        </Button>
      </Stack>
    </Box>
  );
}

interface DiscussPageProps {
  problemId?: number;
  postId?: string;
}

export default function DiscussPage({ problemId, postId }: DiscussPageProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [posts, setPosts] = useState<DiscussPost[]>([]);
  const [post, setPost] = useState<DiscussPost | null>(null);
  const [comments, setComments] = useState<DiscussComment[]>([]);
  const [commentsPage, setCommentsPage] = useState(1);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [sort, setSort] = useState<DiscussSort>('new');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editor, setEditor] = useState<'new' | 'edit' | null>(null);
  const [editingComment, setEditingComment] = useState<string | number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (postId) {
        const [nextPost, result] = await Promise.all([
          discussService.getPost(postId),
          discussService.getComments(postId, commentsPage),
        ]);
        setPost(nextPost);
        setComments(result.items ?? []);
        setPageCount(result.meta?.pageCount ?? 1);
      } else {
        const result = await discussService.getPosts({
          page,
          pageSize: PAGE_SIZE,
          sort,
          problemId,
        });
        setPosts(result.items ?? []);
        setPageCount(result.meta?.pageCount ?? 1);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load discussions.');
    } finally {
      setLoading(false);
    }
  }, [commentsPage, page, postId, problemId, sort]);

  useEffect(() => {
    void authService
      .hydrateFromServer()
      .then((session) => setUser(session?.user ?? null))
      .catch(() => setUser(null));
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  async function savePost(title: string, body: string) {
    if (editor === 'edit' && post)
      await discussService.updatePost(post.id, {
        title,
        body,
        problemId: post.problemId ?? undefined,
      });
    else await discussService.createPost({ title, body, problemId });
    setEditor(null);
    await load();
  }

  async function vote(
    target: 'posts' | 'comments',
    id: string | number,
    current: -1 | 0 | 1 | undefined,
    direction: -1 | 1
  ) {
    const next = current === direction ? 0 : direction;
    await discussService.vote(target, id, next);
    await load();
  }

  const postCard = (item: DiscussPost) => (
    <Card key={item.id} variant="outlined" sx={cardSx}>
      <CardContent>
        <Stack direction="row" spacing={1.5}>
          <Stack alignItems="center" spacing={0.25}>
            <Button
              aria-label="Upvote post"
              onClick={() => void vote('posts', item.id, item.userVote, 1)}
            >
              <ArrowUpwardIcon color={item.userVote === 1 ? 'primary' : 'inherit'} />
            </Button>
            <Typography fontWeight={700}>{item.score}</Typography>
            <Button
              aria-label="Downvote post"
              onClick={() => void vote('posts', item.id, item.userVote, -1)}
            >
              <ArrowDownwardIcon color={item.userVote === -1 ? 'primary' : 'inherit'} />
            </Button>
          </Stack>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              component="a"
              href={`/discuss/${encodeURIComponent(item.id)}`}
              variant="h6"
              sx={{ color: 'var(--foreground)', textDecoration: 'none', fontWeight: 700 }}
            >
              {item.title}
            </Typography>
            <Typography variant="caption" display="block" color="text.secondary">
              {item.author.username} · {safeDate(item.createdAt)} · {item.commentCount} comments
            </Typography>
            {item.problemId && (
              <Chip
                size="small"
                label={item.problemTitle ?? `Problem ${item.problemId}`}
                component="a"
                clickable
                href={`/problems/${item.problemId}`}
                sx={{ mt: 1 }}
              />
            )}
            <Box sx={{ mt: 1.5 }}>
              <SafeMarkdown content={item.body} />
            </Box>
            {sameUser(user, item.author) && (
              <Stack direction="row">
                <Button
                  startIcon={<EditOutlinedIcon />}
                  onClick={() => {
                    setPost(item);
                    setEditor('edit');
                  }}
                >
                  Edit
                </Button>
                <Button
                  color="error"
                  startIcon={<DeleteOutlineIcon />}
                  onClick={() =>
                    void discussService
                      .deletePost(item.id)
                      .then(load)
                      .catch((e) => setError(e.message))
                  }
                >
                  Delete
                </Button>
              </Stack>
            )}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ maxWidth: 1000, mx: 'auto', px: { xs: 2, md: 3 }, py: 4 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ sm: 'center' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography component="h1" variant="h4" fontWeight={800}>
            {postId ? (post?.title ?? 'Discussion') : problemId ? 'Problem discussion' : 'Discuss'}
          </Typography>
          <Typography color="text.secondary">
            Share ideas, ask questions, and learn together.
          </Typography>
        </Box>
        {!postId && !editor && (
          <Button
            variant="contained"
            startIcon={<AddCommentOutlinedIcon />}
            onClick={() => setEditor('new')}
          >
            New post
          </Button>
        )}
      </Stack>

      {editor && (
        <Card variant="outlined" sx={{ ...cardSx, mb: 2 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>
              {editor === 'edit' ? 'Edit post' : 'Create a post'}
            </Typography>
            <MarkdownEditor
              key={`${editor}-${post?.id ?? 'new'}`}
              title={editor === 'edit' ? post?.title : ''}
              body={editor === 'edit' ? post?.body : ''}
              showTitle
              submitLabel={editor === 'edit' ? 'Save changes' : 'Publish post'}
              onCancel={() => setEditor(null)}
              onSubmit={savePost}
            />
          </CardContent>
        </Card>
      )}

      {!postId && (
        <ToggleButtonGroup
          size="small"
          exclusive
          value={sort}
          onChange={(_, value: DiscussSort | null) => {
            if (value) {
              setSort(value);
              setPage(1);
            }
          }}
          sx={{ mb: 2 }}
        >
          <ToggleButton value="new">Newest</ToggleButton>
          <ToggleButton value="top">Top</ToggleButton>
        </ToggleButtonGroup>
      )}
      {error && (
        <Typography role="alert" color="error" sx={{ mb: 2 }}>
          {error}
        </Typography>
      )}
      {loading ? (
        <Stack alignItems="center" sx={{ py: 8 }}>
          <CircularProgress aria-label="Loading discussions" />
        </Stack>
      ) : postId ? (
        <Stack spacing={2}>
          {post && postCard(post)}
          {post && (
            <Card variant="outlined" sx={cardSx}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Comments ({post.commentCount})
                </Typography>
                <MarkdownEditor
                  submitLabel="Add comment"
                  onSubmit={async (_title, body) => {
                    await discussService.createComment(post.id, { body });
                    await load();
                  }}
                />
              </CardContent>
            </Card>
          )}
          {comments.map((comment) => (
            <Card key={comment.id} variant="outlined" sx={cardSx}>
              <CardContent>
                <Stack direction="row" spacing={1}>
                  <Stack alignItems="center">
                    <Button
                      aria-label="Upvote comment"
                      onClick={() => void vote('comments', comment.id, comment.userVote, 1)}
                    >
                      <ArrowUpwardIcon color={comment.userVote === 1 ? 'primary' : 'inherit'} />
                    </Button>
                    <Typography>{comment.score}</Typography>
                    <Button
                      aria-label="Downvote comment"
                      onClick={() => void vote('comments', comment.id, comment.userVote, -1)}
                    >
                      <ArrowDownwardIcon color={comment.userVote === -1 ? 'primary' : 'inherit'} />
                    </Button>
                  </Stack>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="caption" color="text.secondary">
                      {comment.author.username} · {safeDate(comment.createdAt)}
                    </Typography>
                    {editingComment === comment.id ? (
                      <MarkdownEditor
                        body={comment.body}
                        submitLabel="Save comment"
                        onCancel={() => setEditingComment(null)}
                        onSubmit={async (_title, body) => {
                          await discussService.updateComment(postId!, comment.id, { body });
                          setEditingComment(null);
                          await load();
                        }}
                      />
                    ) : (
                      <SafeMarkdown content={comment.body} />
                    )}
                    {sameUser(user, comment.author) && editingComment !== comment.id && (
                      <Stack direction="row">
                        <Button
                          startIcon={<EditOutlinedIcon />}
                          onClick={() => setEditingComment(comment.id)}
                        >
                          Edit
                        </Button>
                        <Button
                          color="error"
                          startIcon={<DeleteOutlineIcon />}
                          onClick={() =>
                            void discussService
                              .deleteComment(postId!, comment.id)
                              .then(load)
                              .catch((e) => setError(e.message))
                          }
                        >
                          Delete
                        </Button>
                      </Stack>
                    )}
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          ))}
          {pageCount > 1 && (
            <Pagination
              page={commentsPage}
              count={pageCount}
              onChange={(_, next) => setCommentsPage(next)}
            />
          )}
        </Stack>
      ) : posts.length ? (
        <Stack spacing={1.5}>{posts.map(postCard)}</Stack>
      ) : (
        <Card variant="outlined" sx={cardSx}>
          <CardContent>
            <Typography color="text.secondary">
              No discussions yet. Start the conversation with a new post.
            </Typography>
          </CardContent>
        </Card>
      )}
      {!postId && pageCount > 1 && !loading && (
        <Stack alignItems="center" sx={{ mt: 3 }}>
          <Pagination
            page={page}
            count={pageCount}
            onChange={(_, next) => setPage(next)}
            color="primary"
          />
        </Stack>
      )}
    </Box>
  );
}
