import type { Difficulty } from '../../types';
import type { ChipProps } from '@mui/material/Chip';

export const DIFFICULTY_CHIP_COLOR_MAP: Record<Difficulty, ChipProps['color']> = {
  easy: 'success',
  medium: 'warning',
  hard: 'error',
};
