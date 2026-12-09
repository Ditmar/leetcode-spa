import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useMemo } from 'react';

import { Alert } from '../../../component-catalog/Alert/Alert';

import type { HeatmapEntry } from '../../../services/user/userService.types';

export interface SubmissionHeatmapProps {
  heatmap: HeatmapEntry[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

function getUtcDayOfWeek(dateStr: string): number {
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return 0;
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

function getIntensityColor(count: number): string {
  if (count <= 0) return 'var(--muted, #ececf0)';
  if (count === 1) return '#9be9a8';
  if (count <= 3) return '#40c463';
  if (count <= 6) return '#30a14e';
  return '#216e39';
}

export function SubmissionHeatmap({
  heatmap,
  loading = false,
  error = null,
  onRetry,
}: SubmissionHeatmapProps) {
  const { weeks, totalSubmissions } = useMemo(() => {
    if (!heatmap.length) {
      return { weeks: [] as (HeatmapEntry | null)[][], totalSubmissions: 0 };
    }

    const total = heatmap.reduce((sum, entry) => sum + entry.count, 0);
    const leadingNulls = getUtcDayOfWeek(heatmap[0].date);
    const cells: (HeatmapEntry | null)[] = [
      ...Array.from({ length: leadingNulls }, () => null),
      ...heatmap,
    ];

    const groupedWeeks: (HeatmapEntry | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) {
      const week = cells.slice(i, i + 7);
      while (week.length < 7) {
        week.push(null);
      }
      groupedWeeks.push(week);
    }

    return { weeks: groupedWeeks, totalSubmissions: total };
  }, [heatmap]);

  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        bgcolor: 'var(--card)',
        border: 1,
        borderColor: 'var(--border)',
        borderRadius: 2,
      }}
      data-testid="heatmap-section"
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1,
          mb: 2,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'var(--foreground)' }}>
          Submission Activity (Last 365 Days UTC)
        </Typography>
        {!loading && !error && (
          <Typography variant="body2" sx={{ color: 'var(--muted-foreground)' }}>
            {totalSubmissions} {totalSubmissions === 1 ? 'submission' : 'submissions'}
          </Typography>
        )}
      </Box>

      {loading ? (
        <Skeleton variant="rectangular" height={120} data-testid="heatmap-loading" />
      ) : error ? (
        <Box data-testid="heatmap-error">
          <Alert severity="error" title="Could not load submission activity">
            {error}
          </Alert>
          {onRetry && (
            <Button size="small" variant="outlined" onClick={onRetry} sx={{ mt: 1.5 }}>
              Try again
            </Button>
          )}
        </Box>
      ) : weeks.length === 0 ? (
        <Typography
          variant="body2"
          sx={{ color: 'var(--muted-foreground)' }}
          data-testid="heatmap-empty"
        >
          No heatmap data available.
        </Typography>
      ) : (
        <>
          <Box
            sx={{
              overflowX: 'auto',
              pb: 1,
            }}
          >
            <Box
              role="grid"
              aria-label="365 day submission heatmap"
              sx={{
                display: 'inline-grid',
                gridAutoFlow: 'column',
                gap: '3px',
              }}
            >
              {weeks.map((week, weekIndex) => (
                <Box
                  key={weekIndex}
                  sx={{ display: 'grid', gridTemplateRows: 'repeat(7, 12px)', gap: '3px' }}
                >
                  {week.map((entry, dayIndex) =>
                    entry ? (
                      <Tooltip
                        key={entry.date}
                        title={`${entry.date}: ${entry.count} ${entry.count === 1 ? 'submission' : 'submissions'}`}
                        arrow
                      >
                        <Box
                          role="gridcell"
                          aria-label={`${entry.date}: ${entry.count} submissions`}
                          data-testid={`heatmap-cell-${entry.date}`}
                          data-date={entry.date}
                          data-count={entry.count}
                          sx={{
                            width: 12,
                            height: 12,
                            borderRadius: '2px',
                            bgcolor: getIntensityColor(entry.count),
                            border: '1px solid',
                            borderColor:
                              entry.count > 0 ? 'rgba(0, 0, 0, 0.08)' : 'var(--border, #e2e8f0)',
                          }}
                        />
                      </Tooltip>
                    ) : (
                      <Box key={`pad-${weekIndex}-${dayIndex}`} sx={{ width: 12, height: 12 }} />
                    )
                  )}
                </Box>
              ))}
            </Box>
          </Box>
          {totalSubmissions === 0 && (
            <Typography
              variant="body2"
              sx={{ mt: 1.5, color: 'var(--muted-foreground)' }}
              data-testid="heatmap-empty-activity"
            >
              No submissions recorded in the last 365 days.
            </Typography>
          )}
        </>
      )}
    </Paper>
  );
}
