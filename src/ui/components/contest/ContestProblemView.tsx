import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

import ClientOnlyMuiProvider from '../../../style-library/ClientOnlyMuiProvider';
import { ProblemWorkspaceView } from '../problems/ProblemWorkspace';

import { ContestCountdown } from './ContestCountdown';
import { CONTEST_STATUS_COLORS, CONTEST_STATUS_LABELS } from './contestUtils';

import type { ContestDetail } from '../../../services/contests/contestsService.types';
import type { ProblemDetail } from '../../../services/problems/problemsService.types';

export interface ContestProblemViewProps {
  contest: ContestDetail;
  problem: ProblemDetail;
}

/**
 * Renders the contest header banner and switcher above the reused ProblemWorkspaceView.
 */
export function ContestProblemContent({ contest, problem }: ContestProblemViewProps) {
  const activeEntry = contest.problems.find((item) => item.id === problem.id);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Paper
        variant="outlined"
        sx={{
          p: 2,
          bgcolor: 'var(--card)',
          borderColor: 'var(--border)',
          borderRadius: 2,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1.5,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            <Button
              component="a"
              href={`/contest/${contest.id}`}
              size="small"
              startIcon={<ArrowBackOutlinedIcon fontSize="small" />}
              sx={{ textTransform: 'none', fontWeight: 600 }}
            >
              Back to contest
            </Button>
            <EmojiEventsOutlinedIcon fontSize="small" color="primary" aria-hidden="true" />
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              {contest.title}
            </Typography>
            <Chip
              label={CONTEST_STATUS_LABELS[contest.status]}
              size="small"
              color={CONTEST_STATUS_COLORS[contest.status]}
              variant="outlined"
            />
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {activeEntry && (
              <Chip label={`${activeEntry.score} pts`} size="small" color="primary" />
            )}
            <ContestCountdown contest={contest} />
          </Box>
        </Box>

        {contest.problems.length > 0 && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            {contest.problems.map((item, idx) => {
              const isCurrent = item.id === problem.id;
              return (
                <Button
                  key={item.id}
                  component="a"
                  href={`/contest/${contest.id}/problems/${item.id}`}
                  size="small"
                  variant={isCurrent ? 'contained' : 'outlined'}
                  sx={{ textTransform: 'none' }}
                >
                  {`P${idx + 1}: ${item.title} (${item.score} pts)`}
                </Button>
              );
            })}
          </Box>
        )}
      </Paper>

      <ProblemWorkspaceView problem={problem} />
    </Box>
  );
}

/**
 * Interactive contest problem workspace island wrapped in ClientOnlyMuiProvider.
 */
export default function ContestProblemView(props: ContestProblemViewProps) {
  return (
    <ClientOnlyMuiProvider>
      <ContestProblemContent {...props} />
    </ClientOnlyMuiProvider>
  );
}
