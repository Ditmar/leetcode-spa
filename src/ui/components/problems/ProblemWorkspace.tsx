import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import SendIcon from '@mui/icons-material/Send';
import Alert from '@mui/material/Alert';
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
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useCallback, useEffect, useRef, useState } from 'react';

import ProblemDetail from '../../../component-catalog/ProblemDetail/ProblemDetail';
import {
  AUTH_SIGN_IN_EVENT,
  AUTH_SIGN_OUT_EVENT,
} from '../../../services/auth/authService.constants';
import { submissionsService } from '../../../services/submissions/submissionsService';
import ClientOnlyMuiProvider from '../../../style-library/ClientOnlyMuiProvider';
import ProblemSubmissionsTab from '../submissions/ProblemSubmissionsTab';
import {
  loadSubmissionDraft,
  parseOpenInEditorParams,
  saveSubmissionDraft,
} from '../submissions/submissionDraftBridge';
import { formatLanguageLabel } from '../submissions/submissionFormatters';

import type { AuthUser } from '../../../services/auth/authService.types';
import type { ProblemDetail as ProblemDetailType } from '../../../services/problems/problemsService.types';
import type { AllowedLanguage } from '../../../services/submissions/submissionsService.constants';
import type { Submission } from '../../../services/submissions/submissionsService.types';
import type { SelectChangeEvent } from '@mui/material/Select';
import type { SyntheticEvent } from 'react';

export interface ProblemWorkspaceProps {
  problem: ProblemDetailType;
  prevProblemId?: number;
  nextProblemId?: number;
  user?: AuthUser | null;
}

const DEFAULT_STARTER_CODES: Record<AllowedLanguage, string> = {
  javascript: `/**\n * @param {any} args\n * @return {any}\n */\nvar solution = function(...args) {\n    // Write your code here\n};`,
  python: `class Solution:\n    def solve(self, *args):\n        # Write your code here\n        pass`,
  java: `class Solution {\n    public void solve() {\n        // Write your code here\n    }\n}`,
  cpp: `class Solution {\npublic:\n    void solve() {\n        // Write your code here\n    }\n};`,
};

export function ProblemWorkspaceView({
  problem,
  prevProblemId,
  nextProblemId,
  user = null,
}: ProblemWorkspaceProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isMobileRef = useRef(isMobile);
  isMobileRef.current = isMobile;

  const [currentUser, setCurrentUser] = useState<AuthUser | null>(user);
  const [leftTab, setLeftTab] = useState<'description' | 'submissions'>('description');
  const [mobileTab, setMobileTab] = useState<'description' | 'code' | 'submissions'>('description');
  const [language, setLanguage] = useState<AllowedLanguage>('javascript');
  const [codeByLanguage, setCodeByLanguage] = useState<Partial<Record<AllowedLanguage, string>>>(
    {}
  );
  const [loadedSubmissionNotice, setLoadedSubmissionNotice] = useState<string | null>(null);

  useEffect(() => {
    setCurrentUser(user);
  }, [user]);

  useEffect(() => {
    const handleSignIn = (event: Event) => {
      setCurrentUser((event as CustomEvent<AuthUser>).detail ?? null);
    };
    const handleSignOut = () => {
      setCurrentUser(null);
    };

    window.addEventListener(AUTH_SIGN_IN_EVENT, handleSignIn);
    window.addEventListener(AUTH_SIGN_OUT_EVENT, handleSignOut);
    return () => {
      window.removeEventListener(AUTH_SIGN_IN_EVENT, handleSignIn);
      window.removeEventListener(AUTH_SIGN_OUT_EVENT, handleSignOut);
    };
  }, []);

  // Load saved draft or submission specified via ?submissionId=...&language=...
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const { submissionId, language: queryLanguage } = parseOpenInEditorParams(
      window.location.search
    );
    const initialLanguage: AllowedLanguage = queryLanguage ?? 'javascript';

    if (queryLanguage) {
      setLanguage(queryLanguage);
    }

    const savedDraft = loadSubmissionDraft(problem.id, initialLanguage);
    if (savedDraft !== null) {
      setCodeByLanguage((prev) => ({ ...prev, [initialLanguage]: savedDraft }));
    }

    if (!submissionId) {
      return;
    }

    const controller = new AbortController();
    submissionsService
      .getById(submissionId, controller.signal)
      .then((submission) => {
        if (controller.signal.aborted) return;
        if (String(submission.problemId) !== String(problem.id)) return;

        saveSubmissionDraft(problem.id, submission.language, submission.code);
        setLanguage(submission.language);
        setCodeByLanguage((prev) => ({ ...prev, [submission.language]: submission.code }));
        setLoadedSubmissionNotice(
          `Loaded ${formatLanguageLabel(submission.language)} code from submission #${submission.id}.`
        );
        if (isMobileRef.current) {
          setMobileTab('code');
        }
      })
      .catch(() => {
        // Fallback to any saved draft already loaded above.
      });

    return () => {
      controller.abort();
    };
  }, [problem.id]);

  const getStarterCode = useCallback(
    (lang: AllowedLanguage) => {
      if (lang === 'javascript' && problem.starterCode) {
        return problem.starterCode;
      }
      return problem.starterCode || DEFAULT_STARTER_CODES[lang] || DEFAULT_STARTER_CODES.javascript;
    },
    [problem.starterCode]
  );

  const editorCode = codeByLanguage[language] ?? getStarterCode(language);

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
    const nextLang = event.target.value as AllowedLanguage;
    setLanguage(nextLang);
    const savedDraft = loadSubmissionDraft(problem.id, nextLang);
    if (savedDraft !== null && codeByLanguage[nextLang] === undefined) {
      setCodeByLanguage((prev) => ({ ...prev, [nextLang]: savedDraft }));
    }
  };

  const handleOpenSubmissionInEditor = useCallback(
    (submission: Submission) => {
      saveSubmissionDraft(problem.id, submission.language, submission.code);
      setLanguage(submission.language);
      setCodeByLanguage((prev) => ({ ...prev, [submission.language]: submission.code }));
      setLoadedSubmissionNotice(
        `Loaded ${formatLanguageLabel(submission.language)} code from submission #${submission.id}.`
      );
      if (isMobile) {
        setMobileTab('code');
      }
    },
    [problem.id, isMobile]
  );

  const submissionsPanelContent = (
    <ProblemSubmissionsTab
      problemId={problem.id}
      user={currentUser}
      onOpenInEditor={handleOpenSubmissionInEditor}
    />
  );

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
          p: leftTab === 'description' ? 0 : 2.5,
        }}
        role="tabpanel"
        id={leftTab === 'description' ? 'panel-description' : 'panel-submissions'}
        aria-labelledby={leftTab === 'description' ? 'tab-description' : 'tab-submissions'}
      >
        {leftTab === 'description' ? <ProblemDetail problem={problem} /> : submissionsPanelContent}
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

      {loadedSubmissionNotice && (
        <Alert
          severity="info"
          onClose={() => setLoadedSubmissionNotice(null)}
          data-testid="loaded-submission-notice"
          sx={{ borderRadius: 0, py: 0.25 }}
        >
          {loadedSubmissionNotice}
        </Alert>
      )}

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
        <Paper
          component="pre"
          elevation={0}
          data-testid="workspace-code-content"
          sx={{
            m: 0,
            p: 1.5,
            borderRadius: 1,
            bgcolor: 'var(--muted)',
            fontFamily: '"Fira Code", monospace',
            fontSize: '0.85rem',
            overflowX: 'auto',
            whiteSpace: 'pre-wrap',
            color: 'var(--foreground)',
          }}
        >
          <code>{editorCode}</code>
        </Paper>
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
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Submit
        </Button>
      </Box>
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
                  p: 2.5,
                  bgcolor: 'var(--card)',
                  borderRadius: 2,
                  border: 1,
                  borderColor: 'var(--border)',
                }}
              >
                {submissionsPanelContent}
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
    </Box>
  );
}

export default function ProblemWorkspace(props: ProblemWorkspaceProps) {
  return (
    <ClientOnlyMuiProvider>
      <ProblemWorkspaceView {...props} />
    </ClientOnlyMuiProvider>
  );
}
