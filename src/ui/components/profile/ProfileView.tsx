import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import LocalFireDepartmentOutlinedIcon from '@mui/icons-material/LocalFireDepartmentOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { useCallback, useEffect, useState } from 'react';

import { Alert } from '../../../component-catalog/Alert/Alert';
import { Avatar } from '../../../component-catalog/Avatar/Avatar';
import { Chart } from '../../../component-catalog/Chart/Chart';
import { isApiError } from '../../../services/api/apiClient';
import authService from '../../../services/auth/authService.active';
import {
  AUTH_SIGN_IN_EVENT,
  AUTH_SIGN_OUT_EVENT,
} from '../../../services/auth/authService.constants';
import { userService } from '../../../services/user/userService';
import ClientOnlyMuiProvider from '../../../style-library/ClientOnlyMuiProvider';

import { SubmissionHeatmap } from './SubmissionHeatmap';

import type {
  SubmissionStatus,
  UserProfile,
  UserStats,
} from '../../../services/user/userService.types';

export interface ProfileViewProps {
  mode: 'own' | 'public';
  /** SSR profile when available. Null on signed-out SSR for `/profile`. */
  initialProfile?: UserProfile | null;
  /** SSR stats when available (own profile). */
  initialStats?: UserStats | null;
  /** True when `/profile/[id]` matches the authenticated viewer. */
  isOwnProfile?: boolean;
  /** True when SSR profile succeeded but stats failed. */
  initialStatsError?: boolean;
  /** Target user ID for `/profile/[id]`. */
  targetUserId?: string;
}

const STATUS_CHIP_COLORS: Record<SubmissionStatus, 'success' | 'error' | 'warning' | 'default'> = {
  Accepted: 'success',
  'Wrong Answer': 'error',
  'Time Limit Exceeded': 'warning',
  'Runtime Error': 'error',
  'Compilation Error': 'error',
  pending: 'default',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatUtcDate(iso: string, includeTime = false): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {}),
    timeZone: 'UTC',
  }).format(date);
}

interface StatCardProps {
  label: string;
  value: string | number;
  loading?: boolean;
}

function StatCard({ label, value, loading = false }: StatCardProps) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 2,
        bgcolor: 'var(--card)',
        borderColor: 'var(--border)',
        borderRadius: 2,
      }}
    >
      <Typography variant="caption" sx={{ color: 'var(--muted-foreground)' }}>
        {label}
      </Typography>
      {loading ? (
        <Skeleton variant="text" width={72} height={34} />
      ) : (
        <Typography variant="h5" sx={{ fontWeight: 700, color: 'var(--foreground)', mt: 0.5 }}>
          {value}
        </Typography>
      )}
    </Paper>
  );
}

/**
 * Profile view content rendered inside a MUI theme provider.
 * Exported separately so unit tests can wrap it with a custom theme provider.
 */
export function ProfileContent({
  mode,
  initialProfile = null,
  initialStats = null,
  isOwnProfile = false,
  initialStatsError = false,
  targetUserId,
}: ProfileViewProps) {
  const [profile, setProfile] = useState<UserProfile | null>(initialProfile);
  const [stats, setStats] = useState<UserStats | null>(initialStats);
  const [isOwn, setIsOwn] = useState<boolean>(mode === 'own' || isOwnProfile);
  const [profileLoading, setProfileLoading] = useState<boolean>(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [unauthenticated, setUnauthenticated] = useState<boolean>(
    mode === 'own' && initialProfile === null
  );
  const [statsLoading, setStatsLoading] = useState<boolean>(false);
  const [statsError, setStatsError] = useState<boolean>(initialStatsError);

  const fetchOwnStats = useCallback(async () => {
    setStatsLoading(true);
    setStatsError(false);
    try {
      const nextStats = await userService.getStats();
      setStats(nextStats);
    } catch {
      setStatsError(true);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const fetchOwnProfileAndStats = useCallback(async () => {
    setProfileLoading(true);
    setProfileError(null);
    setUnauthenticated(false);

    try {
      const [loadedProfile, loadedStats] = await Promise.allSettled([
        userService.getProfile(),
        userService.getStats(),
      ]);

      if (loadedProfile.status === 'rejected') {
        if (isApiError(loadedProfile.reason) && loadedProfile.reason.status === 401) {
          setUnauthenticated(true);
          setProfile(null);
          return;
        }
        setProfileError('Could not load profile details.');
        return;
      }

      setProfile(loadedProfile.value);
      setIsOwn(true);

      if (loadedStats.status === 'fulfilled') {
        setStats(loadedStats.value);
        setStatsError(false);
      } else {
        setStatsError(true);
      }
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function hydrateOwnIfNeeded() {
      if (mode === 'own' && !initialProfile) {
        setProfileLoading(true);
        try {
          const session = await authService.hydrateFromServer();
          if (cancelled) return;
          if (!session) {
            setUnauthenticated(true);
            return;
          }
          await fetchOwnProfileAndStats();
        } catch {
          if (!cancelled) setUnauthenticated(true);
        } finally {
          if (!cancelled) setProfileLoading(false);
        }
        return;
      }

      if (mode === 'public' && initialProfile && !isOwnProfile) {
        try {
          const session = await authService.hydrateFromServer();
          if (cancelled || !session) return;
          if (session.user.id === initialProfile.id) {
            setIsOwn(true);
            await fetchOwnStats();
          }
        } catch {
          // Ignore silent auth check failures on public profile pages.
        }
      }
    }

    hydrateOwnIfNeeded();

    function handleSignIn() {
      if (mode === 'own') {
        void fetchOwnProfileAndStats();
      }
    }

    function handleSignOut() {
      if (mode === 'own') {
        setProfile(null);
        setStats(null);
        setUnauthenticated(true);
      } else {
        setIsOwn(false);
        setStats(null);
      }
    }

    window.addEventListener(AUTH_SIGN_IN_EVENT, handleSignIn);
    window.addEventListener(AUTH_SIGN_OUT_EVENT, handleSignOut);
    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_SIGN_IN_EVENT, handleSignIn);
      window.removeEventListener(AUTH_SIGN_OUT_EVENT, handleSignOut);
    };
  }, [fetchOwnProfileAndStats, fetchOwnStats, initialProfile, isOwnProfile, mode]);

  const handleRetryProfile = async () => {
    if (mode === 'own') {
      await fetchOwnProfileAndStats();
      return;
    }

    if (!targetUserId) return;
    setProfileLoading(true);
    setProfileError(null);
    try {
      const reloaded = await userService.getProfile(targetUserId);
      setProfile(reloaded);
      if (isOwn) {
        await fetchOwnStats();
      }
    } catch {
      setProfileError('Could not load this user profile.');
    } finally {
      setProfileLoading(false);
    }
  };

  if (profileLoading && !profile) {
    return (
      <Box data-testid="profile-loading" sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Paper
          variant="outlined"
          sx={{ p: 3, bgcolor: 'var(--card)', borderColor: 'var(--border)', borderRadius: 2 }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
            <Skeleton variant="circular" width={64} height={64} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width={200} height={32} />
              <Skeleton variant="text" width={140} height={22} />
            </Box>
          </Box>
          <Skeleton variant="text" width="75%" height={22} sx={{ mt: 2 }} />
        </Paper>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' },
            gap: 2,
          }}
        >
          {Array.from({ length: 4 }, (_, idx) => (
            <Skeleton key={idx} variant="rounded" height={88} />
          ))}
        </Box>
        <Skeleton variant="rounded" height={180} />
      </Box>
    );
  }

  if (unauthenticated && !profile) {
    return (
      <Alert severity="info" title="Sign in required">
        <Typography variant="body2" sx={{ mb: 1.5 }}>
          Sign in to view your solved problem statistics, 365-day submission heatmap, and recent
          submissions.
        </Typography>
        <Button variant="contained" size="small" href="/login?redirect=/profile">
          Sign in
        </Button>
      </Alert>
    );
  }

  if (profileError && !profile) {
    return (
      <Alert severity="error" title="Could not load profile">
        <Typography variant="body2" sx={{ mb: 1.5 }}>
          {profileError}
        </Typography>
        <Button variant="outlined" size="small" onClick={handleRetryProfile}>
          Retry
        </Button>
      </Alert>
    );
  }

  if (!profile) {
    return (
      <Alert severity="info" title="Profile unavailable">
        No profile information is available for this account.
      </Alert>
    );
  }

  const displayName = profile.displayName?.trim() || profile.username;
  const solvedTotal = stats ? stats.totalSolved : profile.stats.totalSolved;
  const acceptanceRate = stats ? stats.acceptanceRate : profile.stats.acceptanceRate;
  const difficultySum = stats ? stats.easySolved + stats.mediumSolved + stats.hardSolved : 0;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Header card */}
      <Paper
        variant="outlined"
        sx={{
          p: 3,
          bgcolor: 'var(--card)',
          borderColor: 'var(--border)',
          borderRadius: 2,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
            <Avatar size="xl" variant="primary" src={profile.avatarUrl} alt={displayName}>
              {getInitials(displayName)}
            </Avatar>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
                  {displayName}
                </Typography>
                {profile.role === 'admin' && (
                  <Chip label="Admin" size="small" color="primary" variant="outlined" />
                )}
              </Box>
              <Typography variant="body2" sx={{ color: 'var(--muted-foreground)' }}>
                @{profile.username} · Joined {formatUtcDate(profile.joinedAt)}
              </Typography>
            </Box>
          </Box>

          {isOwn && (
            <Button
              variant="outlined"
              size="small"
              startIcon={<SettingsOutlinedIcon fontSize="small" />}
              href="/settings"
            >
              Edit profile & settings
            </Button>
          )}
        </Box>

        <Typography
          variant="body1"
          sx={{
            mt: 2.5,
            color: profile.bio ? 'var(--foreground)' : 'var(--muted-foreground)',
            fontStyle: profile.bio ? 'normal' : 'italic',
          }}
        >
          {profile.bio?.trim() || 'No bio added yet.'}
        </Typography>
      </Paper>

      {/* Badges */}
      <Paper
        variant="outlined"
        sx={{
          p: 2.5,
          bgcolor: 'var(--card)',
          borderColor: 'var(--border)',
          borderRadius: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
          <EmojiEventsOutlinedIcon fontSize="small" sx={{ color: 'var(--primary)' }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            Badges ({profile.badges.length})
          </Typography>
        </Box>
        {profile.badges.length === 0 ? (
          <Typography variant="body2" sx={{ color: 'var(--muted-foreground)' }}>
            No badges earned yet.
          </Typography>
        ) : (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
            {profile.badges.map((badge) => (
              <Paper
                key={badge.id}
                variant="outlined"
                sx={{
                  px: 1.5,
                  py: 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.25,
                  borderColor: 'var(--border)',
                  bgcolor: 'var(--background)',
                }}
              >
                {badge.iconUrl ? (
                  <Box
                    component="img"
                    src={badge.iconUrl}
                    alt={badge.name}
                    sx={{ width: 28, height: 28, borderRadius: 1, objectFit: 'contain' }}
                  />
                ) : (
                  <EmojiEventsOutlinedIcon fontSize="small" />
                )}
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {badge.name}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'var(--muted-foreground)' }}>
                    Earned {formatUtcDate(badge.earnedAt)}
                  </Typography>
                </Box>
              </Paper>
            ))}
          </Box>
        )}
      </Paper>

      {/* Summary metrics */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, 1fr)',
            md: isOwn ? 'repeat(4, 1fr)' : 'repeat(2, 1fr)',
          },
          gap: 2,
        }}
      >
        <StatCard label="Total Solved" value={solvedTotal} loading={statsLoading && !stats} />
        <StatCard
          label="Acceptance Rate"
          value={`${acceptanceRate.toFixed(1)}%`}
          loading={statsLoading && !stats}
        />
        {isOwn && (
          <>
            <StatCard
              label="Current Streak"
              value={stats ? `${stats.currentStreak}d` : '—'}
              loading={statsLoading && !stats}
            />
            <StatCard
              label="Max Streak"
              value={stats ? `${stats.maxStreak}d` : '—'}
              loading={statsLoading && !stats}
            />
          </>
        )}
      </Box>

      {/* Detailed stats sections (own profile only per API contract) */}
      {isOwn ? (
        <>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1.2fr' },
              gap: 3,
            }}
          >
            {/* Solved by difficulty */}
            <Paper
              variant="outlined"
              sx={{
                p: 2.5,
                bgcolor: 'var(--card)',
                borderColor: 'var(--border)',
                borderRadius: 2,
              }}
            >
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1.5 }}>
                Solved by Difficulty
              </Typography>
              {statsLoading && !stats ? (
                <Skeleton variant="rounded" height={240} />
              ) : statsError && !stats ? (
                <Alert severity="error" title="Could not load difficulty breakdown">
                  <Typography variant="body2" sx={{ mb: 1.5 }}>
                    Unable to fetch solved problem statistics right now.
                  </Typography>
                  <Button variant="outlined" size="small" onClick={fetchOwnStats}>
                    Retry
                  </Button>
                </Alert>
              ) : !stats || difficultySum === 0 ? (
                <Box
                  sx={{
                    py: 5,
                    textAlign: 'center',
                    color: 'var(--muted-foreground)',
                  }}
                >
                  <Typography variant="body2">
                    No problems solved yet. Start practicing to see your breakdown.
                  </Typography>
                </Box>
              ) : (
                <Box>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1.5 }}>
                    <Chip
                      label={`Easy: ${stats.easySolved}`}
                      size="small"
                      color="success"
                      variant="outlined"
                    />
                    <Chip
                      label={`Medium: ${stats.mediumSolved}`}
                      size="small"
                      color="warning"
                      variant="outlined"
                    />
                    <Chip
                      label={`Hard: ${stats.hardSolved}`}
                      size="small"
                      color="error"
                      variant="outlined"
                    />
                  </Box>
                  <Chart
                    type="pie"
                    title="Solved problems by difficulty"
                    series={[{ data: [stats.easySolved, stats.mediumSolved, stats.hardSolved] }]}
                    xAxis={{ labels: ['Easy', 'Medium', 'Hard'] }}
                    height={220}
                  />
                </Box>
              )}
            </Paper>

            {/* Recent submissions */}
            <Paper
              variant="outlined"
              sx={{
                p: 2.5,
                bgcolor: 'var(--card)',
                borderColor: 'var(--border)',
                borderRadius: 2,
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  mb: 1.5,
                }}
              >
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Recent Submissions
                </Typography>
                {stats && (
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                      color: 'var(--muted-foreground)',
                    }}
                  >
                    <LocalFireDepartmentOutlinedIcon fontSize="small" />
                    <Typography variant="caption">Streak: {stats.currentStreak}d</Typography>
                  </Box>
                )}
              </Box>
              {statsLoading && !stats ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {Array.from({ length: 4 }, (_, idx) => (
                    <Skeleton key={idx} variant="rounded" height={44} />
                  ))}
                </Box>
              ) : statsError && !stats ? (
                <Alert severity="error" title="Could not load recent submissions">
                  <Typography variant="body2" sx={{ mb: 1.5 }}>
                    Unable to retrieve your submission history.
                  </Typography>
                  <Button variant="outlined" size="small" onClick={fetchOwnStats}>
                    Retry
                  </Button>
                </Alert>
              ) : !stats || stats.recentSubmissions.length === 0 ? (
                <Box sx={{ py: 5, textAlign: 'center', color: 'var(--muted-foreground)' }}>
                  <Typography variant="body2">No recent submissions yet.</Typography>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {stats.recentSubmissions.map((submission) => (
                    <Box
                      key={submission.id}
                      component="a"
                      href={`/problems/${submission.problemId}`}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1.5,
                        p: 1.25,
                        borderRadius: 1.5,
                        border: '1px solid var(--border)',
                        textDecoration: 'none',
                        color: 'inherit',
                        '&:hover': { bgcolor: 'var(--background)' },
                      }}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          variant="body2"
                          noWrap
                          sx={{ fontWeight: 600, color: 'var(--foreground)' }}
                        >
                          {submission.problemTitle}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'var(--muted-foreground)' }}>
                          {formatUtcDate(submission.submittedAt, true)} UTC
                        </Typography>
                      </Box>
                      <Chip
                        label={submission.status}
                        size="small"
                        color={STATUS_CHIP_COLORS[submission.status] ?? 'default'}
                        variant="outlined"
                      />
                    </Box>
                  ))}
                </Box>
              )}
            </Paper>
          </Box>

          {/* 365-day submission heatmap */}
          <SubmissionHeatmap
            heatmap={stats?.submissionHeatmap ?? []}
            loading={statsLoading && !stats}
            error={statsError && !stats ? 'Could not load 365-day submission activity.' : null}
            onRetry={fetchOwnStats}
          />
        </>
      ) : (
        <Alert severity="info" title="Public profile view">
          Detailed streaks, submission heatmap, and recent submissions are private to the profile
          owner.
        </Alert>
      )}
    </Box>
  );
}

/**
 * Interactive profile page island wrapped in ClientOnlyMuiProvider.
 */
export default function ProfileView(props: ProfileViewProps) {
  return (
    <ClientOnlyMuiProvider>
      <ProfileContent {...props} />
    </ClientOnlyMuiProvider>
  );
}
