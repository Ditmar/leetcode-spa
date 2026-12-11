import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import type { VoteValue } from '../../../services/discuss/discussService.types';

interface VoteControlProps {
  score: number;
  userVote?: VoteValue;
  disabled?: boolean;
  label: string;
  onVote: (value: VoteValue) => void;
}

export default function VoteControl({
  score,
  userVote = 0,
  disabled = false,
  label,
  onVote,
}: VoteControlProps) {
  return (
    <Stack direction="row" alignItems="center" spacing={0.5}>
      <IconButton
        size="small"
        disabled={disabled}
        color={userVote === 1 ? 'primary' : 'default'}
        aria-label={`Upvote ${label}`}
        aria-pressed={userVote === 1}
        onClick={() => onVote(userVote === 1 ? 0 : 1)}
      >
        <ArrowUpwardIcon fontSize="small" />
      </IconButton>
      <Typography variant="body2" aria-label={`Score of ${label}`}>
        {score}
      </Typography>
      <IconButton
        size="small"
        disabled={disabled}
        color={userVote === -1 ? 'primary' : 'default'}
        aria-label={`Downvote ${label}`}
        aria-pressed={userVote === -1}
        onClick={() => onVote(userVote === -1 ? 0 : -1)}
      >
        <ArrowDownwardIcon fontSize="small" />
      </IconButton>
    </Stack>
  );
}
