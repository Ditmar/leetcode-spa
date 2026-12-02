import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import Chip from '@mui/material/Chip';
import { useEffect, useState } from 'react';

import { formatCountdownDuration, getCountdownTarget } from './contestUtils';

import type { Contest } from '../../../services/contests/contestsService.types';

export interface ContestCountdownProps {
  contest: Pick<Contest, 'status' | 'startTime' | 'endTime'>;
}

/**
 * Displays a live client-side countdown timer for upcoming or active contests.
 * Avoids SSR hydration mismatches by activating clock ticks only after mount.
 */
export function ContestCountdown({ contest }: ContestCountdownProps) {
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    setNowMs(Date.now());
    if (contest.status === 'past') return;

    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [contest.endTime, contest.startTime, contest.status]);

  if (contest.status === 'past') {
    return null;
  }

  const target = nowMs !== null ? getCountdownTarget(contest, nowMs) : null;
  const label = target
    ? `${target.label} ${formatCountdownDuration(target.remainingMs)}`
    : contest.status === 'upcoming'
      ? 'Starts soon'
      : 'In progress';

  return (
    <Chip
      icon={<AccessTimeOutlinedIcon fontSize="small" />}
      label={label}
      size="small"
      color={contest.status === 'active' ? 'success' : 'primary'}
      variant="outlined"
      data-testid="contest-countdown"
    />
  );
}
