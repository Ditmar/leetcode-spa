import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import SendIcon from '@mui/icons-material/Send';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useCallback, useEffect, useRef, useState } from 'react';

import AuthModal from '../../../app/components/AuthModal/AuthModal';
import ProblemDetail from '../../../component-catalog/ProblemDetail/ProblemDetail';
import AppProvider from '../../../context/AppConfigContext';
import { useAuth } from '../../../services/auth/useAuth';
import { submissionsService } from '../../../services/submissions/submissionsService';
import {
  ALLOWED_LANGUAGES,
  ExecutionStatus,
  type AllowedLanguage,
} from '../../../services/submissions/submissionsService.constants';
import { SubmissionServiceError } from '../../../services/submissions/submissionsService.errors';
import ClientOnlyMuiProvider from '../../../style-library/ClientOnlyMuiProvider';

import SubmissionResultsPanel, { type SubmissionAction } from './SubmissionResultsPanel';

import type { ProblemDetail as ProblemDetailType } from '../../../services/problems/problemsService.types';
import type {
  ExecutionResult,
  Submission,
  SubmissionProgressStatus,
} from '../../../services/submissions/submissionsService.types';
import type { SelectChangeEvent } from '@mui/material/Select';
import type { SyntheticEvent } from 'react';

export interface ProblemWorkspaceProps {
  problem: ProblemDetailType;
  prevProblemId?: number;
  nextProblemId?: number;
  onAccepted?: (problemId: number) => void;
}

const DEFAULT_STARTER_CODES: Record<string, string> = {
  javascript: `/**\n * @param {any} args\n * @return {any}\n */\nvar solution = function(...args) {\n    // Write your code here\n};`,
  python: `class Solution:\n    def solve(self, *args):\n        # Write your code here\n        pass`,
  java: `class Solution {\n    public void solve() {\n        // Write your code here\n    }\n}`,
  cpp: `class Solution {\npublic:\n    void solve() {\n        // Write your code here\n    }\n};`,
};

interface PendingAction {
  mode: SubmissionAction;
  problemId: number;
  language: AllowedLanguage;
  code: string;
}

interface ActionResult {
  action: PendingAction;
  result: ExecutionResult | Submission;
}

interface WorkspaceMessage {
  message: string;
  severity: 'error' | 'info';
}

function isAbortError(error: unknown): boolean {
  return (
    (error instanceof SubmissionServiceError && error.code === 'ABORTED') ||
    (error instanceof DOMException && error.name === 'AbortError')
  );
}

function getActionErrorMessage(error: unknown): string {
  if (error instanceof SubmissionServiceError) {
    if (error.status === 429) {
      return 'Too many requests. Please wait a moment and try again.';
    }

    if (error.status === 408) {
      return 'The interface stopped waiting for this execution. It may still complete on the server.';
    }

    if (error.status === 401) {
      return 'Sign-in failed. Check your credentials and try again.';
    }

    return error.message;
  }

  return error instanceof Error ? error.message : 'We could not run your code. Try again.';
}

export function ProblemWorkspaceView({
  problem,
  prevProblemId,
  nextProblemId,
  onAccepted,
}: ProblemWorkspaceProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { isAuthenticated } = useAuth();

  const [leftTab, setLeftTab] = useState<'description' | 'submissions'>('description');
  const [mobileTab, setMobileTab] = useState<'description' | 'code' | 'submissions'>('description');
  const [language, setLanguage] = useState<AllowedLanguage>('javascript');
  const [code, setCode] = useState(() => problem.starterCode || DEFAULT_STARTER_CODES.javascript);
  const [activeAction, setActiveAction] = useState<SubmissionAction | null>(null);
  const [actionResult, setActionResult] = useState<ActionResult | null>(null);
  const [message, setMessage] = useState<WorkspaceMessage | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [progressStatus, setProgressStatus] = useState<SubmissionProgressStatus | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalKey, setAuthModalKey] = useState(0);
  const [pendingAuthAction, setPendingAuthAction] = useState<PendingAction | null>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);
  const pendingAuthActionRef = useRef<PendingAction | null>(null);

  useEffect(
    () => () => {
      requestIdRef.current += 1;
      controllerRef.current?.abort();
    },
    []
  );

  const executeAction = useCallback(
    async (action: PendingAction, isAuthRetry = false) => {
      const requestId = requestIdRef.current + 1;
      requestIdRef.current = requestId;

      const controller = new AbortController();
      controllerRef.current = controller;
      setActiveAction(action.mode);
      setActionResult(null);
      setMessage(null);
      setProgressStatus(null);
      const handleProgress = (status: SubmissionProgressStatus) => {
        if (requestId === requestIdRef.current) {
          setProgressStatus(status);
        }
      };

      try {
        const result =
          action.mode === 'run'
            ? await submissionsService.run(
                {
                  problemId: action.problemId,
                  language: action.language,
                  code: action.code,
                },
                controller.signal,
                handleProgress
              )
            : await submissionsService.submit(
                {
                  problemId: action.problemId,
                  language: action.language,
                  code: action.code,
                },
                controller.signal,
                handleProgress
              );

        if (requestId === requestIdRef.current) {
          setActionResult({ action, result });
          if (action.mode === 'submit' && result.status === ExecutionStatus.ACCEPTED) {
            onAccepted?.(action.problemId);
          }
        }
      } catch (error) {
        if (requestId !== requestIdRef.current) {
          return;
        }

        if (isAbortError(error)) {
          setMessage({ severity: 'info', message: 'Execution cancelled.' });
        } else if (
          error instanceof SubmissionServiceError &&
          error.status === 401 &&
          !isAuthRetry
        ) {
          pendingAuthActionRef.current = action;
          setPendingAuthAction(action);
          setAuthModalKey((key) => key + 1);
          setAuthModalOpen(true);
        } else {
          setMessage({ severity: 'error', message: getActionErrorMessage(error) });
        }
      } finally {
        if (requestId === requestIdRef.current) {
          controllerRef.current = null;
          setActiveAction(null);
          setProgressStatus(null);
        }
      }
    },
    [onAccepted]
  );

  useEffect(() => {
    if (!isAuthenticated || pendingAuthAction === null) {
      return;
    }

    const action = pendingAuthActionRef.current;
    pendingAuthActionRef.current = null;
    setPendingAuthAction(null);
    setAuthModalOpen(false);

    if (action) {
      void executeAction(action, true);
    }
  }, [executeAction, isAuthenticated, pendingAuthAction]);

  useEffect(() => {
    if (activeAction === null) {
      setElapsedSeconds(0);
      return;
    }

    const startedAt = Date.now();
    const intervalId = window.setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [activeAction]);

  const startAction = (mode: SubmissionAction) => {
    void executeAction({ mode, problemId: problem.id, language, code });
  };

  const cancelAction = () => {
    if (!controllerRef.current) {
      return;
    }

    requestIdRef.current += 1;
    controllerRef.current.abort();
    controllerRef.current = null;
    setActiveAction(null);
    setProgressStatus(null);
    setMessage({ severity: 'info', message: 'Execution cancelled.' });
  };

  const handleLeftTabChange = (_event: SyntheticEvent, newValue: 'description' | 'submissions') => {
    setLeftTab(newValue);
  };

  const handleMobileTabChange = (
    _event: SyntheticEvent,
    newValue: 'description' | 'code' | 'submissions'
  ) => {
    setMobileTab(newValue);
  };

  const handleLanguageChange = (event: SelectChangeEvent<string>) => {
    const selectedLanguage = ALLOWED_LANGUAGES.find((item) => item === event.target.value);
    if (selectedLanguage) {
      setLanguage(selectedLanguage);
    }
  };

  const descriptionPanel = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'var(--card)',
        borderRadius: 2,
        border: 1,
        borderColor: 'var(--border)',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ borderBottom: 1, borderColor: 'var(--border)', px: 2, bgcolor: 'var(--muted)' }}>
        <Tabs
          value={leftTab}
          onChange={handleLeftTabChange}
          aria-label="Problem information tabs"
          textColor="primary"
          indicatorColor="primary"
        >
          <Tab
            label="Description"
            value="description"
            id="tab-description"
            aria-controls="panel-description"
            data-testid="tab-description"
            sx={{ textTransform: 'none', fontWeight: 600 }}
          />
          <Tab
            label="Submissions"
            value="submissions"
            id="tab-submissions"
            aria-controls="panel-submissions"
            data-testid="tab-submissions"
            sx={{ textTransform: 'none', fontWeight: 600 }}
          />
        </Tabs>
      </Box>

      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          p: leftTab === 'description' ? 0 : 3,
        }}
        role="tabpanel"
        id={leftTab === 'description' ? 'panel-description' : 'panel-submissions'}
        aria-labelledby={leftTab === 'description' ? 'tab-description' : 'tab-submissions'}
      >
        {leftTab === 'description' ? (
          <ProblemDetail problem={problem} />
        ) : (
          <Box sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
              No Submissions Yet
            </Typography>
            <Typography variant="body2">
              Submit your code to see your run and submission history here.
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );

  const codePanel = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'var(--card)',
        borderRadius: 2,
        border: 1,
        borderColor: 'var(--border)',
        overflow: 'hidden',
      }}
    >
      {/* Code Area Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2,
          py: 1,
          borderBottom: 1,
          borderColor: 'var(--border)',
          bgcolor: 'var(--muted)',
        }}
      >
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <Select
            value={language}
            onChange={handleLanguageChange}
            data-testid="language-select"
            aria-label="Programming language selector"
            sx={{
              height: 32,
              fontSize: '0.8125rem',
              fontWeight: 500,
              bgcolor: 'var(--card)',
            }}
          >
            <MenuItem value="javascript">JavaScript</MenuItem>
            <MenuItem value="python">Python</MenuItem>
            <MenuItem value="java">Java</MenuItem>
            <MenuItem value="cpp">C++</MenuItem>
          </Select>
        </FormControl>

        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>
          Code Editor (SPA-019)
        </Typography>
      </Box>

      {/* Code Display / Editor Workspace */}
      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          p: 2,
          bgcolor: 'var(--background)',
          fontFamily: '"Fira Code", monospace',
          fontSize: '0.875rem',
          lineHeight: 1.6,
          color: 'var(--foreground)',
        }}
      >
        <TextField
          label="Code editor"
          aria-label="Code editor"
          data-testid="code-editor"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          multiline
          fullWidth
          minRows={10}
          maxRows={22}
          spellCheck={false}
          sx={{
            '& .MuiInputBase-root': {
              alignItems: 'flex-start',
              bgcolor: 'var(--card)',
              fontFamily: '"Fira Code", monospace',
              fontSize: '0.875rem',
              lineHeight: 1.6,
            },
            '& textarea': {
              tabSize: 2,
            },
          }}
        />
      </Box>

      {/* Code Bottom Action Bar */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: 1.5,
          px: 2,
          py: 1.25,
          borderTop: 1,
          borderColor: 'var(--border)',
          bgcolor: 'var(--muted)',
        }}
      >
        <Button
          variant="outlined"
          color="inherit"
          size="small"
          startIcon={<PlayArrowIcon fontSize="small" />}
          data-testid="run-code-button"
          disabled={activeAction !== null}
          onClick={() => startAction('run')}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Run
        </Button>
        <Button
          variant="contained"
          color="success"
          size="small"
          startIcon={<SendIcon fontSize="small" />}
          data-testid="submit-code-button"
          disabled={activeAction !== null}
          onClick={() => startAction('submit')}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Submit
        </Button>
      </Box>
      <SubmissionResultsPanel
        action={actionResult?.action.mode ?? null}
        elapsedSeconds={elapsedSeconds}
        error={message}
        isRunning={activeAction !== null}
        onCancel={cancelAction}
        progressStatus={progressStatus}
        onRetry={
          actionResult && String(actionResult.result.status) === 'system_error'
            ? () => void executeAction(actionResult.action)
            : undefined
        }
        result={actionResult?.result ?? null}
      />
    </Box>
  );

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
        p: { xs: 1.5, sm: 2, md: 3 },
        minHeight: 'calc(100vh - 120px)',
        boxSizing: 'border-box',
      }}
    >
      {/* Top Workspace Navigation Toolbar */}
      <Paper
        elevation={0}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1.5,
          px: 2,
          py: 1,
          bgcolor: 'var(--card)',
          border: 1,
          borderColor: 'var(--border)',
          borderRadius: 2,
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <Button
            component="a"
            href="/problems"
            size="small"
            color="inherit"
            startIcon={<FormatListBulletedIcon fontSize="small" />}
            sx={{ textTransform: 'none', fontWeight: 600 }}
            data-testid="back-to-problems"
          >
            Problem List
          </Button>

          <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'var(--foreground)' }}>
            {problem.id}. {problem.title}
          </Typography>

          <Chip
            label={problem.difficulty}
            size="small"
            color={
              problem.difficulty === 'Easy'
                ? 'success'
                : problem.difficulty === 'Medium'
                  ? 'warning'
                  : 'error'
            }
            sx={{ height: 22, fontSize: '0.75rem', fontWeight: 600 }}
          />
        </Stack>

        {/* Prev / Next Problem Navigation Links */}
        <Stack direction="row" spacing={1} alignItems="center">
          {prevProblemId ? (
            <Button
              component="a"
              href={`/problems/${prevProblemId}`}
              size="small"
              color="inherit"
              variant="outlined"
              startIcon={<ArrowBackIosNewIcon sx={{ fontSize: '0.75rem !important' }} />}
              sx={{ textTransform: 'none', fontSize: '0.8125rem' }}
              data-testid="prev-problem-link"
            >
              Prev
            </Button>
          ) : (
            <Button
              disabled
              size="small"
              variant="outlined"
              startIcon={<ArrowBackIosNewIcon sx={{ fontSize: '0.75rem !important' }} />}
              sx={{ textTransform: 'none', fontSize: '0.8125rem' }}
            >
              Prev
            </Button>
          )}

          {nextProblemId ? (
            <Button
              component="a"
              href={`/problems/${nextProblemId}`}
              size="small"
              color="inherit"
              variant="outlined"
              endIcon={<ArrowForwardIosIcon sx={{ fontSize: '0.75rem !important' }} />}
              sx={{ textTransform: 'none', fontSize: '0.8125rem' }}
              data-testid="next-problem-link"
            >
              Next
            </Button>
          ) : (
            <Button
              disabled
              size="small"
              variant="outlined"
              endIcon={<ArrowForwardIosIcon sx={{ fontSize: '0.75rem !important' }} />}
              sx={{ textTransform: 'none', fontSize: '0.8125rem' }}
            >
              Next
            </Button>
          )}
        </Stack>
      </Paper>

      {/* Main Workspace Body */}
      {isMobile ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 500 }}>
          <Box sx={{ borderBottom: 1, borderColor: 'var(--border)', mb: 1.5 }}>
            <Tabs
              value={mobileTab}
              onChange={handleMobileTabChange}
              aria-label="Mobile workspace view tabs"
              variant="fullWidth"
              textColor="primary"
              indicatorColor="primary"
            >
              <Tab
                label="Description"
                value="description"
                id="mobile-tab-description"
                aria-controls="mobile-panel-description"
                data-testid="mobile-tab-description"
                sx={{ textTransform: 'none', fontWeight: 600 }}
              />
              <Tab
                label="Code"
                value="code"
                id="mobile-tab-code"
                aria-controls="mobile-panel-code"
                data-testid="mobile-tab-code"
                sx={{ textTransform: 'none', fontWeight: 600 }}
              />
              <Tab
                label="Submissions"
                value="submissions"
                id="mobile-tab-submissions"
                aria-controls="mobile-panel-submissions"
                data-testid="mobile-tab-submissions"
                sx={{ textTransform: 'none', fontWeight: 600 }}
              />
            </Tabs>
          </Box>

          <Box sx={{ flex: 1 }}>
            {mobileTab === 'description' && descriptionPanel}
            {mobileTab === 'code' && codePanel}
            {mobileTab === 'submissions' && (
              <Box
                sx={{
                  p: 3,
                  textAlign: 'center',
                  bgcolor: 'var(--card)',
                  borderRadius: 2,
                  border: 1,
                  borderColor: 'var(--border)',
                }}
              >
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  Submissions
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  No submissions recorded yet for this problem.
                </Typography>
              </Box>
            )}
          </Box>
        </Box>
      ) : (
        /* Desktop Two-Pane Split Layout */
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 2,
            flex: 1,
            minHeight: 'calc(100vh - 200px)',
          }}
        >
          <Box sx={{ height: '100%', minHeight: 0 }}>{descriptionPanel}</Box>
          <Box sx={{ height: '100%', minHeight: 0 }}>{codePanel}</Box>
        </Box>
      )}
      <AuthModal key={authModalKey} isOpen={authModalOpen} />
    </Box>
  );
}

export default function ProblemWorkspace(props: ProblemWorkspaceProps) {
  return (
    <AppProvider>
      <ClientOnlyMuiProvider>
        <ProblemWorkspaceView {...props} />
      </ClientOnlyMuiProvider>
    </AppProvider>
  );
}
