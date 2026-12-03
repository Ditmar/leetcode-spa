import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { useCallback, useEffect, useState } from 'react';

import { Alert } from '../../../component-catalog/Alert/Alert';
import { isApiError } from '../../../services/api/apiClient';
import { submissionsService } from '../../../services/submissions/submissionsService';
import {
  LANGUAGE_LABELS,
  SUBMISSION_STATUS_COLORS,
  SUBMISSION_STATUS_LABELS,
  formatSubmissionDateTime,
} from '../submissions/submissionsUtils';

import type { Submission } from '../../../services/submissions/submissionsService.types';

export interface ProblemSubmissionsTabProps {
  problemId: number;
  onOpenInEditor: (submission: Submission) => void;
}

function getHttpStatus(error: unknown): number | null {
  if (isApiError(error)) return error.status;
  if (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    typeof (error as { status: unknown }).status === 'number'
  ) {
    return (error as { status: number }).status;
  }
  return null;
}

/**
 * Submissions history tab inside the problem workspace, filtered to `problemId`.
 */
export function ProblemSubmissionsTab({ problemId, onOpenInEditor }: ProblemSubmissionsTabProps) {
  const [mounted, setMounted] = useState(false);
  const [items, setItems] = useState<Submission[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [unauthenticated, setUnauthenticated] = useState<boolean>(false);

  const loadProblemSubmissions = useCallback(async () => {
    setLoading(true);
    setError(null);
    setUnauthenticated(false);
    try {
      const response = await submissionsService.getHistory({ problemId, page: 1, limit: 20 });
      setItems(response?.items ?? []);
    } catch (err) {
      if (getHttpStatus(err) === 401) {
        setUnauthenticated(true);
      } else {
        setError('Could not load submissions for this problem.');
      }
    } finally {
      setLoading(false);
    }
  }, [problemId]);

  useEffect(() => {
    setMounted(true);
    void loadProblemSubmissions();
  }, [loadProblemSubmissions]);

  if (loading) {
    return (
      <Box
        data-testid="problem-submissions-loading"
        sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}
      >
        {Array.from({ length: 3 }, (_, idx) => (
          <Skeleton key={idx} variant="rounded" height={56} />
        ))}
      </Box>
    );
  }

  if (unauthenticated) {
    return (
      <Alert severity="info" title="Sign in required">
        <Box component="span" sx={{ display: 'block', mb: 1.5 }}>
          Sign in to see your past submissions for this problem.
        </Box>
        <Button variant="contained" size="small" href={`/login?redirect=/problems/${problemId}`}>
          Sign in
        </Button>
      </Alert>
    );
  }

  if (error) {
    return (
      <Alert severity="error" title="Could not load submissions">
        <Box component="span" sx={{ display: 'block', mb: 1.5 }}>
          {error}
        </Box>
        <Button variant="outlined" size="small" onClick={() => void loadProblemSubmissions()}>
          Retry
        </Button>
      </Alert>
    );
  }

  if (items.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
          No Submissions Yet
        </Typography>
        <Typography variant="body2">
          Submit your code to see your run and submission history here.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
          Your submissions ({items.length})
        </Typography>
        <Button
          component="a"
          href={`/submissions?problemId=${problemId}`}
          size="small"
          sx={{ textTransform: 'none' }}
        >
          View all
        </Button>
      </Box>

      {items.map((submission) => (
        <Box
          key={submission.id}
          data-testid={`problem-submission-${submission.id}`}
          sx={{
            p: 1.5,
            borderRadius: 1.5,
            border: '1px solid var(--border)',
            bgcolor: 'var(--background)',
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Chip
                label={SUBMISSION_STATUS_LABELS[submission.status] ?? submission.status}
                size="small"
                color={SUBMISSION_STATUS_COLORS[submission.status] ?? 'default'}
                variant="outlined"
              />
              <Chip
                label={LANGUAGE_LABELS[submission.language] ?? submission.language}
                size="small"
                variant="outlined"
              />
            </Box>
            <Typography variant="caption" sx={{ color: 'var(--muted-foreground)' }}>
              {formatSubmissionDateTime(submission.submittedAt, mounted)}
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1,
            }}
          >
            <Typography variant="caption" sx={{ color: 'var(--muted-foreground)' }}>
              {submission.passedTests}/{submission.totalTests} tests ·{' '}
              {submission.runtime !== undefined ? `${submission.runtime} ms` : '—'}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                component="a"
                href={`/submissions/${submission.id}`}
                size="small"
                variant="outlined"
                sx={{ textTransform: 'none' }}
              >
                Details
              </Button>
              <Button
                size="small"
                variant="contained"
                endIcon={<OpenInNewOutlinedIcon fontSize="small" />}
                onClick={() => onOpenInEditor(submission)}
                sx={{ textTransform: 'none' }}
              >
                Open in editor
              </Button>
            </Box>
          </Box>
        </Box>
      ))}
    </Box>
  );
}
