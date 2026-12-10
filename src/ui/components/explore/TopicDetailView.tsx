import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Alert } from '../../../component-catalog/Alert/Alert';
import { isApiError } from '../../../services/api/apiClient';
import authService from '../../../services/auth/authService.active';
import {
  AUTH_SIGN_IN_EVENT,
  AUTH_SIGN_OUT_EVENT,
} from '../../../services/auth/authService.constants';
import { exploreService } from '../../../services/explore/exploreService';
import { submissionsService } from '../../../services/submissions/submissionsService';
import { ExecutionStatus } from '../../../services/submissions/submissionsService.constants';
import ClientOnlyMuiProvider from '../../../style-library/ClientOnlyMuiProvider';

import {
  PROBLEM_DIFFICULTY_COLORS,
  TOPIC_DIFFICULTY_COLORS,
  clampProgress,
  formatProblemDifficultyLabel,
  formatTopicDifficultyLabel,
  resolveTopicIcon,
} from './exploreUtils';

import type { TopicDetail, TopicProblem } from '../../../services/explore/exploreService.types';

export interface TopicDetailViewProps {
  initialTopic: TopicDetail;
}

/**
 * Computes percentage progress when backend doesn't return an explicit number or during local fallback.
 */
function computeCompletedCount(problems: TopicProblem[]): number {
  return problems.filter((problem) => problem.completed).length;
}

/**
 * Synchronizes topic problem completion flags with accepted user submissions so solved problems
 * automatically count toward Explore progress without requiring manual checkbox toggles.
 */
export async function syncTopicWithAcceptedSubmissions(
  currentTopic: TopicDetail,
  excludedIds: ReadonlySet<string> = new Set()
): Promise<TopicDetail> {
  const uncompleted = currentTopic.problems.filter(
    (problem) => !problem.completed && !excludedIds.has(problem.id)
  );
  if (uncompleted.length === 0) return currentTopic;

  const history = await submissionsService.getHistory({
    status: ExecutionStatus.ACCEPTED,
    pageSize: 100,
  });

  const acceptedIds = new Set(
    (history.data ?? [])
      .filter((item) => item.status === ExecutionStatus.ACCEPTED)
      .map((item) => String(item.problemId))
  );

  const newlySolved = uncompleted.filter(
    (problem) =>
      acceptedIds.has(problem.id) || (problem.slug ? acceptedIds.has(problem.slug) : false)
  );
  if (newlySolved.length === 0) return currentTopic;

  let latestProgress = currentTopic.progress;
  const syncedIds = new Set<string>();

  for (const problem of newlySolved) {
    try {
      const updated = await exploreService.updateProgress(currentTopic.id, problem.id, true);
      latestProgress = updated.progress;
      syncedIds.add(problem.id);
    } catch {
      // Stop attempting automatic sync if unauthorized or transiently unavailable.
      break;
    }
  }

  if (syncedIds.size === 0) return currentTopic;

  return {
    ...currentTopic,
    progress: latestProgress,
    problems: currentTopic.problems.map((problem) =>
      syncedIds.has(problem.id) ? { ...problem, completed: true } : problem
    ),
  };
}

/**
 * Interactive Explore topic detail view rendered inside a MUI theme provider.
 * Exported separately so unit tests can wrap it directly with MuiThemeProvider.
 */
export function TopicDetailContent({ initialTopic }: TopicDetailViewProps) {
  const [topic, setTopic] = useState<TopicDetail>(initialTopic);
  const [updatingProblemId, setUpdatingProblemId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [requiresSignIn, setRequiresSignIn] = useState<boolean>(false);
  const manuallyPendingIdsRef = useRef<Set<string>>(new Set());
  const syncRequestIdRef = useRef<number>(0);

  const reloadTopicAndSync = useCallback(async (topicId: string) => {
    const reqId = ++syncRequestIdRef.current;
    try {
      const freshTopic = await exploreService.getTopicById(topicId);
      if (reqId !== syncRequestIdRef.current) return;
      const synced = await syncTopicWithAcceptedSubmissions(
        freshTopic,
        manuallyPendingIdsRef.current
      ).catch(() => freshTopic);
      if (reqId !== syncRequestIdRef.current) return;
      setTopic(synced);
    } catch {
      // Keep current topic data rendered if silent refresh fails.
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function syncIfSignedIn() {
      try {
        const session = await authService.hydrateFromServer();
        if (cancelled || !session) return;
        await reloadTopicAndSync(initialTopic.id);
      } catch {
        // Ignore silent sync errors on background check.
      }
    }

    void syncIfSignedIn();

    function handleSignIn() {
      manuallyPendingIdsRef.current.clear();
      setRequiresSignIn(false);
      setActionError(null);
      void reloadTopicAndSync(initialTopic.id);
    }

    function handleSignOut() {
      manuallyPendingIdsRef.current.clear();
      syncRequestIdRef.current++;
      setTopic((prev) => ({
        ...prev,
        progress: 0,
        problems: prev.problems.map((problem) => ({ ...problem, completed: false })),
      }));
    }

    function handleFocus() {
      void syncIfSignedIn();
    }

    window.addEventListener(AUTH_SIGN_IN_EVENT, handleSignIn);
    window.addEventListener(AUTH_SIGN_OUT_EVENT, handleSignOut);
    window.addEventListener('focus', handleFocus);
    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_SIGN_IN_EVENT, handleSignIn);
      window.removeEventListener(AUTH_SIGN_OUT_EVENT, handleSignOut);
      window.removeEventListener('focus', handleFocus);
    };
  }, [initialTopic.id, reloadTopicAndSync]);

  const handleToggleProblem = async (problem: TopicProblem) => {
    syncRequestIdRef.current++;
    const nextCompleted = !problem.completed;
    setUpdatingProblemId(problem.id);
    setActionError(null);
    setRequiresSignIn(false);

    try {
      const updated = await exploreService.updateProgress(topic.id, problem.id, nextCompleted);
      if (nextCompleted) {
        manuallyPendingIdsRef.current.delete(problem.id);
      } else {
        manuallyPendingIdsRef.current.add(problem.id);
      }
      setTopic((prev) => ({
        ...prev,
        progress: updated.progress,
        problems: prev.problems.map((item) =>
          item.id === problem.id ? { ...item, completed: nextCompleted } : item
        ),
      }));
    } catch (err) {
      if (isApiError(err) && err.status === 401) {
        setRequiresSignIn(true);
      } else {
        setActionError('Could not update completion status. Please try again.');
      }
    } finally {
      setUpdatingProblemId(null);
    }
  };

  const Icon = resolveTopicIcon(topic.icon);
  const progressPct = clampProgress(topic.progress);
  const completedCount = computeCompletedCount(topic.problems);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box>
        <Button
          component="a"
          href="/explore"
          size="small"
          startIcon={<ArrowBackOutlinedIcon fontSize="small" />}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Back to Explore
        </Button>
      </Box>

      {/* Topic Header */}
      <Paper
        variant="outlined"
        sx={{ p: 3, bgcolor: 'var(--card)', borderColor: 'var(--border)', borderRadius: 2 }}
      >
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap' }}>
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: 'var(--muted)',
              color: 'var(--primary)',
              flexShrink: 0,
            }}
          >
            <Icon fontSize="large" aria-hidden="true" />
          </Box>
          <Box sx={{ flex: 1, minWidth: 240 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 0.75 }}>
              <Chip label={topic.category} size="small" variant="outlined" />
              <Chip
                label={formatTopicDifficultyLabel(topic.difficulty)}
                size="small"
                color={TOPIC_DIFFICULTY_COLORS[topic.difficulty] ?? 'default'}
                variant="outlined"
              />
            </Box>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 0.75 }}>
              {topic.title}
            </Typography>
            <Typography variant="body1" sx={{ color: 'var(--muted-foreground)' }}>
              {topic.description}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ mt: 3 }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 0.75,
            }}
          >
            <Typography variant="body2" sx={{ color: 'var(--muted-foreground)' }}>
              {completedCount} of {topic.problems.length} completed
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 700, color: 'var(--foreground)' }}>
              {progressPct}%
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={progressPct}
            aria-label={`${topic.title} completion progress`}
            sx={{ height: 8, borderRadius: 4 }}
          />
        </Box>
      </Paper>

      {requiresSignIn && (
        <Alert severity="warning" title="Sign in required">
          <Box component="span" sx={{ display: 'block', mb: 1.5 }}>
            Sign in to save your problem completion progress across sessions.
          </Box>
          <Button variant="contained" size="small" href={`/login?redirect=/explore/${topic.id}`}>
            Sign in
          </Button>
        </Alert>
      )}

      {actionError && (
        <Alert severity="error" title="Update failed">
          {actionError}
        </Alert>
      )}

      {/* Problems List */}
      <Paper
        variant="outlined"
        sx={{ p: 3, bgcolor: 'var(--card)', borderColor: 'var(--border)', borderRadius: 2 }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
          Problems ({topic.problems.length})
        </Typography>

        {topic.problems.length === 0 ? (
          <Alert severity="info" title="No problems yet">
            No problems are currently linked to this topic.
          </Alert>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
            {topic.problems.map((problem) => {
              const isUpdating = updatingProblemId === problem.id;
              return (
                <Box
                  key={problem.id}
                  data-testid={`topic-problem-${problem.id}`}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 1.5,
                    p: 1.5,
                    borderRadius: 1.5,
                    border: '1px solid var(--border)',
                    bgcolor: 'var(--background)',
                  }}
                >
                  <Box
                    sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0, flex: 1 }}
                  >
                    <Tooltip title={problem.completed ? 'Mark as pending' : 'Mark as completed'}>
                      <IconButton
                        size="small"
                        onClick={() => handleToggleProblem(problem)}
                        disabled={isUpdating}
                        aria-label={
                          problem.completed
                            ? `Mark ${problem.title} as pending`
                            : `Mark ${problem.title} as completed`
                        }
                        color={problem.completed ? 'success' : 'default'}
                      >
                        {problem.completed ? (
                          <CheckCircleIcon fontSize="small" />
                        ) : (
                          <RadioButtonUncheckedIcon fontSize="small" />
                        )}
                      </IconButton>
                    </Tooltip>

                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        component="a"
                        href={`/problems/${problem.slug || problem.id}`}
                        variant="body1"
                        sx={{
                          fontWeight: 600,
                          color: 'var(--foreground)',
                          textDecoration: 'none',
                          '&:hover': { textDecoration: 'underline' },
                        }}
                      >
                        {problem.title}
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip
                      label={formatProblemDifficultyLabel(problem.difficulty)}
                      size="small"
                      color={PROBLEM_DIFFICULTY_COLORS[problem.difficulty] ?? 'default'}
                      variant="outlined"
                    />
                    <Chip
                      label={problem.completed ? 'Completed' : 'Pending'}
                      size="small"
                      color={problem.completed ? 'success' : 'default'}
                      variant={problem.completed ? 'filled' : 'outlined'}
                    />
                    <Button
                      component="a"
                      href={`/problems/${problem.slug || problem.id}`}
                      size="small"
                      variant="outlined"
                      endIcon={<OpenInNewOutlinedIcon fontSize="small" />}
                      sx={{ textTransform: 'none' }}
                    >
                      Solve
                    </Button>
                  </Box>
                </Box>
              );
            })}
          </Box>
        )}
      </Paper>
    </Box>
  );
}

/**
 * Interactive Explore topic detail island wrapped in ClientOnlyMuiProvider.
 */
export default function TopicDetailView(props: TopicDetailViewProps) {
  return (
    <ClientOnlyMuiProvider>
      <TopicDetailContent {...props} />
    </ClientOnlyMuiProvider>
  );
}
