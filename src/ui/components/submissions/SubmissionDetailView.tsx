import AccessTimeIcon from '@mui/icons-material/AccessTime';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import MemoryIcon from '@mui/icons-material/Memory';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import SpeedIcon from '@mui/icons-material/Speed';
import TerminalIcon from '@mui/icons-material/Terminal';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import ReadOnlyCodeViewer from './ReadOnlyCodeViewer';
import { buildOpenInEditorUrl, saveSubmissionDraft } from './submissionDraftBridge';
import {
  formatLanguageLabel,
  formatMemory,
  formatRuntime,
  formatSubmissionDate,
  formatTestSummary,
  getStatusDisplay,
} from './submissionFormatters';

import type { Submission } from '../../../services/submissions/submissionsService.types';

export interface SubmissionDetailViewProps {
  submission: Submission;
  problemTitle?: string;
  showProblemLink?: boolean;
  detailPageHref?: string;
  onOpenInEditor?: (submission: Submission) => void;
  onBack?: () => void;
  navigate?: (url: string) => void;
}

export default function SubmissionDetailView({
  submission,
  problemTitle,
  showProblemLink = true,
  detailPageHref,
  onOpenInEditor,
  onBack,
  navigate = (url: string) => {
    window.location.assign(url);
  },
}: SubmissionDetailViewProps) {
  const statusMeta = getStatusDisplay(submission.status);
  const localDateShort = formatSubmissionDate(submission.submittedAt);
  const localDateFull = formatSubmissionDate(submission.submittedAt, { includeSeconds: true });
  const testResults = submission.testResults ?? [];

  const handleOpenInEditor = () => {
    saveSubmissionDraft(submission.problemId, submission.language, submission.code);
    if (onOpenInEditor) {
      onOpenInEditor(submission);
      return;
    }
    const url = buildOpenInEditorUrl({
      problemId: submission.problemId,
      submissionId: submission.id,
      language: submission.language,
    });
    navigate(url);
  };

  return (
    <Stack spacing={2.5} data-testid="submission-detail-view">
      {/* Header row */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
      >
        <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
          {onBack && (
            <Button
              size="small"
              variant="text"
              color="inherit"
              startIcon={<ArrowBackIcon fontSize="small" />}
              onClick={onBack}
              data-testid="submission-detail-back"
              sx={{ textTransform: 'none', fontWeight: 600 }}
            >
              Back
            </Button>
          )}
          <Chip
            label={statusMeta.label}
            color={statusMeta.color}
            size="small"
            data-testid="submission-detail-status"
            sx={{ fontWeight: 700 }}
          />
          <Chip
            label={formatLanguageLabel(submission.language)}
            variant="outlined"
            size="small"
            sx={{ fontWeight: 600 }}
          />
          {showProblemLink && (
            <Button
              component="a"
              href={`/problems/${encodeURIComponent(String(submission.problemId))}`}
              size="small"
              variant="text"
              sx={{ textTransform: 'none', fontWeight: 600 }}
              data-testid="submission-problem-link"
            >
              {problemTitle
                ? `#${submission.problemId}. ${problemTitle}`
                : `Problem #${submission.problemId}`}
            </Button>
          )}
        </Stack>

        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
          {detailPageHref && (
            <Button
              component="a"
              href={detailPageHref}
              size="small"
              variant="outlined"
              color="inherit"
              endIcon={<OpenInNewIcon fontSize="small" />}
              sx={{ textTransform: 'none', fontWeight: 600 }}
              data-testid="submission-full-page-link"
            >
              Full view
            </Button>
          )}
          <Button
            size="small"
            variant="contained"
            color="primary"
            startIcon={<TerminalIcon fontSize="small" />}
            onClick={handleOpenInEditor}
            data-testid="open-in-editor-button"
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            Open in editor
          </Button>
        </Stack>
      </Stack>

      {/* Metrics & Local Date */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, minmax(0, 1fr))',
            md: 'repeat(4, minmax(0, 1fr))',
          },
          gap: 1.5,
        }}
      >
        <Paper
          elevation={0}
          sx={{
            p: 1.5,
            border: 1,
            borderColor: 'var(--border)',
            borderRadius: 2,
            bgcolor: 'var(--card)',
          }}
        >
          <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.5 }}>
            <SpeedIcon fontSize="small" sx={{ color: 'text.secondary' }} />
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              Runtime
            </Typography>
          </Stack>
          <Typography variant="subtitle1" fontWeight={700} data-testid="submission-detail-runtime">
            {formatRuntime(submission.runtime)}
          </Typography>
        </Paper>

        <Paper
          elevation={0}
          sx={{
            p: 1.5,
            border: 1,
            borderColor: 'var(--border)',
            borderRadius: 2,
            bgcolor: 'var(--card)',
          }}
        >
          <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.5 }}>
            <MemoryIcon fontSize="small" sx={{ color: 'text.secondary' }} />
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              Memory
            </Typography>
          </Stack>
          <Typography variant="subtitle1" fontWeight={700} data-testid="submission-detail-memory">
            {formatMemory(submission.memory)}
          </Typography>
        </Paper>

        <Paper
          elevation={0}
          sx={{
            p: 1.5,
            border: 1,
            borderColor: 'var(--border)',
            borderRadius: 2,
            bgcolor: 'var(--card)',
          }}
        >
          <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.5 }}>
            <CheckCircleOutlineIcon fontSize="small" sx={{ color: 'text.secondary' }} />
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              Test cases
            </Typography>
          </Stack>
          <Typography variant="subtitle1" fontWeight={700} data-testid="submission-detail-tests">
            {formatTestSummary(submission.passedTests, submission.totalTests)} passed
          </Typography>
        </Paper>

        <Paper
          elevation={0}
          sx={{
            p: 1.5,
            border: 1,
            borderColor: 'var(--border)',
            borderRadius: 2,
            bgcolor: 'var(--card)',
          }}
        >
          <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.5 }}>
            <AccessTimeIcon fontSize="small" sx={{ color: 'text.secondary' }} />
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              Submitted (local time)
            </Typography>
          </Stack>
          <Typography
            variant="body2"
            fontWeight={600}
            component="time"
            dateTime={submission.submittedAt}
            title={localDateFull}
            data-testid="submission-detail-date"
          >
            {localDateFull !== '—' ? localDateFull : localDateShort}
          </Typography>
        </Paper>
      </Box>

      {/* Read-only code editor */}
      <Box>
        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
          Submitted Code
        </Typography>
        <ReadOnlyCodeViewer code={submission.code ?? ''} language={submission.language} />
      </Box>

      {/* Error / stdout output */}
      {submission.stderr && (
        <Box data-testid="submission-detail-stderr">
          <Typography variant="subtitle2" fontWeight={700} color="error.main" sx={{ mb: 1 }}>
            Error Output
          </Typography>
          <Alert
            severity="error"
            icon={false}
            sx={{ p: 0, '& .MuiAlert-message': { width: '100%', p: 0 } }}
          >
            <Box
              component="pre"
              sx={{
                m: 0,
                p: 1.5,
                overflowX: 'auto',
                whiteSpace: 'pre-wrap',
                fontFamily: '"Fira Code", monospace',
                fontSize: '0.8125rem',
              }}
            >
              {submission.stderr}
            </Box>
          </Alert>
        </Box>
      )}

      {submission.stdout && (
        <Box data-testid="submission-detail-stdout">
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
            Standard Output
          </Typography>
          <Paper
            component="pre"
            elevation={0}
            sx={{
              m: 0,
              p: 1.5,
              borderRadius: 2,
              border: 1,
              borderColor: 'var(--border)',
              bgcolor: 'var(--muted)',
              overflowX: 'auto',
              whiteSpace: 'pre-wrap',
              fontFamily: '"Fira Code", monospace',
              fontSize: '0.8125rem',
            }}
          >
            {submission.stdout}
          </Paper>
        </Box>
      )}

      {/* Test results */}
      {testResults.length > 0 && (
        <Box data-testid="submission-detail-test-results">
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
            Test Results ({testResults.length})
          </Typography>
          <Stack spacing={1.25}>
            {testResults.map((result, index) => {
              const isHidden = !result.input && !result.expectedOutput && !result.actualOutput;
              return (
                <Paper
                  key={index}
                  elevation={0}
                  sx={{
                    p: 1.5,
                    border: 1,
                    borderColor: 'var(--border)',
                    borderRadius: 2,
                    bgcolor: 'var(--card)',
                  }}
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={1}
                    sx={{ mb: isHidden ? 0 : 1 }}
                  >
                    <Stack direction="row" spacing={1} alignItems="center">
                      {result.passed ? (
                        <CheckCircleOutlineIcon fontSize="small" color="success" />
                      ) : (
                        <CancelOutlinedIcon fontSize="small" color="error" />
                      )}
                      <Typography variant="body2" fontWeight={600}>
                        Case #{index + 1}
                        {isHidden ? ' (Hidden)' : ''}
                      </Typography>
                      <Chip
                        label={result.passed ? 'Passed' : 'Failed'}
                        color={result.passed ? 'success' : 'error'}
                        size="small"
                        sx={{ height: 20, fontSize: '0.72rem', fontWeight: 600 }}
                      />
                    </Stack>
                    {result.runtime !== undefined && (
                      <Typography variant="caption" color="text.secondary">
                        {formatRuntime(result.runtime)}
                      </Typography>
                    )}
                  </Stack>

                  {!isHidden && (
                    <>
                      <Divider sx={{ my: 1 }} />
                      <Stack spacing={1}>
                        <Box>
                          <Typography variant="caption" color="text.secondary" fontWeight={600}>
                            Input
                          </Typography>
                          <Box
                            component="pre"
                            sx={{
                              m: 0,
                              mt: 0.25,
                              p: 1,
                              borderRadius: 1,
                              bgcolor: 'var(--muted)',
                              fontFamily: '"Fira Code", monospace',
                              fontSize: '0.8rem',
                              overflowX: 'auto',
                            }}
                          >
                            {result.input}
                          </Box>
                        </Box>
                        <Box
                          sx={{
                            display: 'grid',
                            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                            gap: 1,
                          }}
                        >
                          <Box>
                            <Typography variant="caption" color="text.secondary" fontWeight={600}>
                              Expected Output
                            </Typography>
                            <Box
                              component="pre"
                              sx={{
                                m: 0,
                                mt: 0.25,
                                p: 1,
                                borderRadius: 1,
                                bgcolor: 'var(--muted)',
                                fontFamily: '"Fira Code", monospace',
                                fontSize: '0.8rem',
                                overflowX: 'auto',
                              }}
                            >
                              {result.expectedOutput}
                            </Box>
                          </Box>
                          <Box>
                            <Typography variant="caption" color="text.secondary" fontWeight={600}>
                              Actual Output
                            </Typography>
                            <Box
                              component="pre"
                              sx={{
                                m: 0,
                                mt: 0.25,
                                p: 1,
                                borderRadius: 1,
                                bgcolor: 'var(--muted)',
                                fontFamily: '"Fira Code", monospace',
                                fontSize: '0.8rem',
                                overflowX: 'auto',
                              }}
                            >
                              {result.actualOutput}
                            </Box>
                          </Box>
                        </Box>
                      </Stack>
                    </>
                  )}
                </Paper>
              );
            })}
          </Stack>
        </Box>
      )}
    </Stack>
  );
}
