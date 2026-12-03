import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';

import { ContestCountdown } from './ContestCountdown';
import {
  CONTEST_STATUS_COLORS,
  CONTEST_STATUS_LABELS,
  formatContestDateTime,
} from './contestUtils';

import type { Contest } from '../../../services/contests/contestsService.types';

export interface ContestCardProps {
  contest: Contest;
  onElapsed?: () => void;
}

/**
 * Displays a contest card with local schedule timestamps, countdown, and detail link.
 */
export function ContestCard({ contest, onElapsed }: ContestCardProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <Paper
      variant="outlined"
      data-testid={`contest-card-${contest.id}`}
      sx={{
        p: 2.5,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 2,
        bgcolor: 'var(--card)',
        borderColor: 'var(--border)',
        borderRadius: 2,
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
            flexWrap: 'wrap',
          }}
        >
          <Chip
            label={CONTEST_STATUS_LABELS[contest.status]}
            size="small"
            color={CONTEST_STATUS_COLORS[contest.status]}
            variant={contest.status === 'past' ? 'outlined' : 'filled'}
          />
          <ContestCountdown contest={contest} onElapsed={onElapsed} />
        </Box>

        <Typography variant="h6" component="h2" sx={{ fontWeight: 700 }}>
          {contest.title}
        </Typography>

        {contest.description && (
          <Typography variant="body2" sx={{ color: 'var(--muted-foreground)' }}>
            {contest.description}
          </Typography>
        )}

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, mt: 0.5 }}>
          <Box
            sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'var(--muted-foreground)' }}
          >
            <CalendarTodayOutlinedIcon fontSize="small" aria-hidden="true" />
            <Typography variant="caption">
              {formatContestDateTime(contest.startTime, mounted)} –{' '}
              {formatContestDateTime(contest.endTime, mounted)}
            </Typography>
          </Box>
          {contest.participantsCount !== undefined && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                color: 'var(--muted-foreground)',
              }}
            >
              <GroupOutlinedIcon fontSize="small" aria-hidden="true" />
              <Typography variant="caption">
                {contest.participantsCount}{' '}
                {contest.participantsCount === 1 ? 'participant' : 'participants'}
              </Typography>
            </Box>
          )}
        </Box>
      </Box>

      <Button
        component="a"
        href={`/contest/${contest.id}`}
        variant="outlined"
        size="small"
        endIcon={<ArrowForwardOutlinedIcon fontSize="small" />}
        sx={{ alignSelf: 'flex-start', textTransform: 'none', fontWeight: 600 }}
      >
        View contest
      </Button>
    </Paper>
  );
}
