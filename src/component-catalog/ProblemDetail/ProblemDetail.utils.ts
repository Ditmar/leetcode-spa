import { DIFFICULTY_CHIP_COLOR_MAP } from './ProblemDetail.constants';

import type { Difficulty } from '../../types';
import type { ChipProps } from '@mui/material/Chip';

export const getDifficultyChipColor = (difficulty: Difficulty): ChipProps['color'] =>
  DIFFICULTY_CHIP_COLOR_MAP[difficulty];
