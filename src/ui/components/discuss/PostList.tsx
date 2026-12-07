import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Link from '@mui/material/Link';
import Pagination from '@mui/material/Pagination';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';

import { DEFAULT_PAGE_SIZE, discussService } from '../../../services/discuss/discussService';

import { formatDate, getErrorMessage } from './discussUtils';
import MarkdownEditor from './MarkdownEditor';
import { useCurrentUser } from './useCurrentUser';

import type {
  DiscussId,
  DiscussList,
  DiscussPost,
  DiscussSort,
} from '../../../services/discuss/discussService.types';

interface PostListProps {
  problemId?: DiscussId;
}

export default function PostList({ problemId }: PostListProps) {
  const { user } = useCurrentUser();
  const [sort, setSort] = useState<DiscussSort>('new');
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState<DiscussList<DiscussPost> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isWriting, setIsWriting] = useState(false);

  useEffect(() => {
    let isActive = true;

    setIsLoading(true);
    setError('');

    discussService
      .getPosts({ page, pageSize: DEFAULT_PAGE_SIZE, sort, problemId })
      .then((data) => {
        if (isActive) setResult(data);
      })
      .catch((caught) => {
        if (isActive) setError(getErrorMessage(caught, 'Could not load the posts.'));
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [page, sort, problemId, reloadKey]);

  async function handleCreate({ title, body }: { title: string; body: string }) {
    await discussService.createPost({
      title,
      body,
      ...(problemId !== undefined && { problemId }),
    });
    setIsWriting(false);
    setSort('new');
    setPage(1);
    setReloadKey((value) => value + 1);
  }

  const posts = result?.items ?? [];

  return (
    <Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        gap={1}
        sx={{ mb: 2 }}
      >
        <Typography variant="h5" component="h1" sx={{ fontWeight: 700 }}>
          Discuss
        </Typography>

        <Stack direction="row" spacing={1}>
          <ToggleButtonGroup
            exclusive
            size="small"
            value={sort}
            aria-label="Sort posts"
            onChange={(_event, value: DiscussSort | null) => {
              if (value) {
                setSort(value);
                setPage(1);
              }
            }}
          >
            <ToggleButton value="new">Newest</ToggleButton>
            <ToggleButton value="top">Top</ToggleButton>
          </ToggleButtonGroup>

          {user ? (
            <Button
              variant="contained"
              size="small"
              onClick={() => setIsWriting((value) => !value)}
            >
              {isWriting ? 'Close' : 'New post'}
            </Button>
          ) : (
            <Button size="small" href="/login">
              Log in to write
            </Button>
          )}
        </Stack>
      </Stack>

      {isWriting && (
        <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
          <MarkdownEditor showTitle submitLabel="Publish" onSubmit={handleCreate} />
        </Paper>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress aria-label="Loading posts" />
        </Box>
      ) : (
        <Stack spacing={1.5}>
          {posts.length === 0 && !error && (
            <Typography color="text.secondary">No posts yet. Be the first to write one.</Typography>
          )}

          {posts.map((post) => (
            <Paper key={post.id} variant="outlined" sx={{ p: 2 }}>
              <Link
                href={`/discuss/${encodeURIComponent(String(post.id))}`}
                underline="hover"
                sx={{ fontWeight: 600, fontSize: '1.05rem' }}
              >
                {post.title}
              </Link>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {post.author.username} · {formatDate(post.createdAt)} · {post.score} points ·{' '}
                {post.commentCount} comments
              </Typography>
            </Paper>
          ))}
        </Stack>
      )}

      {result && result.meta.totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
          <Pagination
            count={result.meta.totalPages}
            page={page}
            onChange={(_event, value) => setPage(value)}
          />
        </Box>
      )}
    </Box>
  );
}
