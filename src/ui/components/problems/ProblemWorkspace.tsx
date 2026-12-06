import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useState } from 'react';

import ProblemDetail from '../../../component-catalog/ProblemDetail/ProblemDetail';
import ClientOnlyMuiProvider from '../../../style-library/ClientOnlyMuiProvider';

import { ProblemExecution } from './ProblemExecution';
import { ProblemSubmissionHistory } from './ProblemSubmissionHistory';

import type { ProblemDetail as ProblemDetailType } from '../../../services/problems/problemsService.types';
import type { SyntheticEvent } from 'react';

export interface ProblemWorkspaceProps {
  problem: ProblemDetailType;
  prevProblemId?: string;
  nextProblemId?: string;
}

export function ProblemWorkspaceView({
  problem,
  prevProblemId,
  nextProblemId,
}: ProblemWorkspaceProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [leftTab, setLeftTab] = useState<'description' | 'submissions'>('description');
  const [mobileTab, setMobileTab] = useState<'description' | 'code' | 'submissions'>('description');
  const [revision, setRevision] = useState(0);
  const handleLeftTabChange = (_event: SyntheticEvent, newValue: 'description' | 'submissions') => {
    setLeftTab(newValue);
  };

  const handleMobileTabChange = (
    _event: SyntheticEvent,
    newValue: 'description' | 'code' | 'submissions'
  ) => {
    setMobileTab(newValue);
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
          <ProblemSubmissionHistory problemId={problem.id} revision={revision} />
        )}
      </Box>
    </Box>
  );

  const codePanel = (
    <ProblemExecution problem={problem} onSubmitted={() => setRevision((value) => value + 1)} />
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
            {problem.number ?? problem.id}. {problem.title}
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

      <Box sx={{ display: { xs: 'block', md: 'none' }, borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={mobileTab}
          onChange={handleMobileTabChange}
          aria-label="Mobile workspace view tabs"
          variant="fullWidth"
        >
          <Tab label="Description" value="description" />
          <Tab label="Code" value="code" />
          <Tab label="Submissions" value="submissions" />
        </Tabs>
      </Box>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(2,minmax(0,1fr))' },
          gap: 2,
          flex: 1,
        }}
      >
        <Box sx={{ display: { xs: mobileTab === 'code' ? 'none' : 'block', md: 'block' } }}>
          {isMobile ? (
            mobileTab === 'submissions' ? (
              <ProblemSubmissionHistory problemId={problem.id} revision={revision} />
            ) : (
              <ProblemDetail problem={problem} />
            )
          ) : (
            descriptionPanel
          )}
        </Box>
        <Box sx={{ display: { xs: mobileTab === 'code' ? 'block' : 'none', md: 'block' } }}>
          {codePanel}
        </Box>
      </Box>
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
