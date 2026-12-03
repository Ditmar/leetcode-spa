import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import Chip from '@mui/material/Chip';
import { useEffect, useRef, useState } from 'react';

import { formatCountdownDuration, getCountdownTarget } from './contestUtils';

import type { Contest } from '../../../services/contests/contestsService.types';

export interface ContestCountdownProps {
  contest: Pick<Contest, 'status' | 'startTime' | 'endTime'>;
  /** Optional callback fired once when remaining time reaches 0. */
  onElapsed?: () => void;
}

/**
 * Displays a live client-side countdown timer for upcoming or active contests.
 * Avoids SSR hydration mismatches by activating clock ticks only after mount.
 */
export function ContestCountdown({ contest, onElapsed }: ContestCountdownProps) {
  const [nowMs, setNowMs] = useState<number | null>(null);
  const onElapsedRef = useRef(onElapsed);
  onElapsedRef.current = onElapsed;
  const firedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const fireKey = `${contest.status}|${contest.startTime}|${contest.endTime}`;
    const initialNow = Date.now();
    setNowMs(initialNow);

    if (contest.status === 'past') return;

    const initialTarget = getCountdownTarget(contest, initialNow);
    if (initialTarget && initialTarget.remainingMs === 0) {
      if (firedKeyRef.current !== fireKey) {
        firedKeyRef.current = fireKey;
        onElapsedRef.current?.();
      }
      return;
    }

    const timer = window.setInterval(() => {
      const now = Date.now();
      setNowMs(now);
      const target = getCountdownTarget(contest, now);
      if (target && target.remainingMs === 0 && firedKeyRef.current !== fireKey) {
        firedKeyRef.current = fireKey;
        window.clearInterval(timer);
        onElapsedRef.current?.();
      }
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
