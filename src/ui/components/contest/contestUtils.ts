import { CONTEST_STATUSES } from '../../../services/contests/contestsService.types';

import type {
  Contest,
  ContestStatus,
  Difficulty,
} from '../../../services/contests/contestsService.types';

export const CONTEST_STATUS_LABELS: Record<ContestStatus, string> = {
  active: 'Live',
  upcoming: 'Upcoming',
  past: 'Past',
};

export const CONTEST_STATUS_COLORS: Record<ContestStatus, 'success' | 'primary' | 'default'> = {
  active: 'success',
  upcoming: 'primary',
  past: 'default',
};

export const CONTEST_DIFFICULTY_COLORS: Record<Difficulty, 'success' | 'warning' | 'error'> = {
  easy: 'success',
  medium: 'warning',
  hard: 'error',
};

export function isContestStatus(value: string | null | undefined): value is ContestStatus {
  return CONTEST_STATUSES.includes(value as ContestStatus);
}

/**
 * Parses URL query parameters into a valid contest status and 1-based page number.
 */
export function parseContestListQuery(search: string | URLSearchParams): {
  status: ContestStatus;
  page: number;
} {
  const params = typeof search === 'string' ? new URLSearchParams(search) : search;
  const rawStatus = params.get('status')?.trim();
  const rawPage = Number(params.get('page'));

  return {
    status: isContestStatus(rawStatus) ? rawStatus : 'active',
    page: Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1,
  };
}

/**
 * Serializes contest list filters into a URL query string without a leading `?`.
 */
export function buildContestListQuery(filters: { status: ContestStatus; page: number }): string {
  const params = new URLSearchParams();
  params.set('status', filters.status);
  if (filters.page > 1) {
    params.set('page', String(filters.page));
  }
  return params.toString();
}

/**
 * Formats an ISO timestamp in UTC for deterministic SSR hydration, or in the user's
 * local timezone once mounted in the browser.
 */
export function formatContestDateTime(iso: string, useLocalTimeZone = false): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
    ...(useLocalTimeZone ? {} : { timeZone: 'UTC' }),
  }).format(date);
}

/**
 * Computes countdown label and remaining milliseconds for active or upcoming contests.
 */
export function getCountdownTarget(
  contest: Pick<Contest, 'status' | 'startTime' | 'endTime'>,
  nowMs: number
): { label: string; remainingMs: number } | null {
  if (contest.status === 'past') return null;

  const targetIso = contest.status === 'upcoming' ? contest.startTime : contest.endTime;
  const targetMs = new Date(targetIso).getTime();
  if (Number.isNaN(targetMs)) return null;

  return {
    label: contest.status === 'upcoming' ? 'Starts in' : 'Ends in',
    remainingMs: Math.max(0, targetMs - nowMs),
  };
}

/**
 * Formats milliseconds into `Xd HH:MM:SS` or `HH:MM:SS`.
 */
export function formatCountdownDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');

  return days > 0 ? `${days}d ${hh}:${mm}:${ss}` : `${hh}:${mm}:${ss}`;
}
