import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

import {
  TOPIC_DIFFICULTY_COLORS,
  clampProgress,
  formatTopicDifficultyLabel,
  resolveTopicIcon,
} from './exploreUtils';

import type { ExploreTopic } from '../../../services/explore/exploreService.types';

export interface TopicCardProps {
  topic: ExploreTopic;
}

/**
 * Displays a summary card for an Explore topic including category, difficulty, and progress bar.
 */
export function TopicCard({ topic }: TopicCardProps) {
  const Icon = resolveTopicIcon(topic.icon);
  const progress = clampProgress(topic.progress);

  return (
    <Paper
      variant="outlined"
      data-testid={`topic-card-${topic.id}`}
      sx={{
        p: 2.5,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 2,
        bgcolor: 'var(--card)',
        borderColor: 'var(--border)',
        borderRadius: 2,
        height: '100%',
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 1.5,
          }}
        >
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: 'var(--muted)',
              color: 'var(--primary)',
              flexShrink: 0,
            }}
          >
            <Icon fontSize="medium" aria-hidden="true" />
          </Box>
          <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            <Chip label={topic.category} size="small" variant="outlined" />
            <Chip
              label={formatTopicDifficultyLabel(topic.difficulty)}
              size="small"
              color={TOPIC_DIFFICULTY_COLORS[topic.difficulty] ?? 'default'}
              variant="outlined"
            />
          </Box>
        </Box>

        <Box>
          <Typography variant="h6" component="h2" sx={{ fontWeight: 700, mb: 0.5 }}>
            {topic.title}
          </Typography>
          <Typography variant="body2" sx={{ color: 'var(--muted-foreground)' }}>
            {topic.description}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Box>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 0.75,
            }}
          >
            <Typography variant="caption" sx={{ color: 'var(--muted-foreground)' }}>
              {topic.totalProblems} {topic.totalProblems === 1 ? 'problem' : 'problems'}
            </Typography>
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'var(--foreground)' }}>
              {progress}% complete
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={progress}
            aria-label={`${topic.title} progress`}
            sx={{ height: 6, borderRadius: 3 }}
          />
        </Box>

        <Button
          component="a"
          href={`/explore/${topic.id}`}
          variant="outlined"
          size="small"
          endIcon={<ArrowForwardOutlinedIcon fontSize="small" />}
          fullWidth
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Open topic
        </Button>
      </Box>
    </Paper>
  );
}
