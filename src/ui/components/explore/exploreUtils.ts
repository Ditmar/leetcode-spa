import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import CodeOutlinedIcon from '@mui/icons-material/CodeOutlined';
import DataArrayOutlinedIcon from '@mui/icons-material/DataArrayOutlined';
import ExploreOutlinedIcon from '@mui/icons-material/ExploreOutlined';
import FunctionsOutlinedIcon from '@mui/icons-material/FunctionsOutlined';
import HubOutlinedIcon from '@mui/icons-material/HubOutlined';
import SortOutlinedIcon from '@mui/icons-material/SortOutlined';

import type {
  TopicDifficulty,
  TopicFilters,
  TopicProblemDifficulty,
} from '../../../services/explore/exploreService.types';
import type { SvgIconComponent } from '@mui/icons-material';

export const TOPIC_DIFFICULTY_ORDER: readonly TopicDifficulty[] = [
  'beginner',
  'intermediate',
  'advanced',
];

export const TOPIC_DIFFICULTY_COLORS: Record<TopicDifficulty, 'success' | 'warning' | 'error'> = {
  beginner: 'success',
  intermediate: 'warning',
  advanced: 'error',
};

export const TOPIC_DIFFICULTY_LABELS: Record<TopicDifficulty, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export const PROBLEM_DIFFICULTY_COLORS: Record<
  TopicProblemDifficulty,
  'success' | 'warning' | 'error'
> = {
  easy: 'success',
  medium: 'warning',
  hard: 'error',
};

export const PROBLEM_DIFFICULTY_LABELS: Record<TopicProblemDifficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

const TOPIC_ICON_MAP: Record<string, SvgIconComponent> = {
  array: DataArrayOutlinedIcon,
  arrays: DataArrayOutlinedIcon,
  tree: AccountTreeOutlinedIcon,
  trees: AccountTreeOutlinedIcon,
  graph: HubOutlinedIcon,
  graphs: HubOutlinedIcon,
  dp: AutoAwesomeOutlinedIcon,
  dynamic: AutoAwesomeOutlinedIcon,
  sort: SortOutlinedIcon,
  sorting: SortOutlinedIcon,
  math: FunctionsOutlinedIcon,
  code: CodeOutlinedIcon,
};

function formatDifficultyLabel(value: string, map: Record<string, string>): string {
  const normalized = value.trim().toLowerCase();
  if (normalized in map) {
    return map[normalized];
  }
  return normalized ? normalized[0].toUpperCase() + normalized.slice(1) : value;
}

/**
 * Maps a topic difficulty enum (`beginner` | `intermediate` | `advanced`) to its display label.
 */
export function formatTopicDifficultyLabel(difficulty: string): string {
  return formatDifficultyLabel(difficulty, TOPIC_DIFFICULTY_LABELS);
}

/**
 * Maps a problem difficulty enum (`easy` | `medium` | `hard`) to its display label.
 */
export function formatProblemDifficultyLabel(difficulty: string): string {
  return formatDifficultyLabel(difficulty, PROBLEM_DIFFICULTY_LABELS);
}

/**
 * Resolves a backend icon key into a Material UI icon component, falling back safely.
 */
export function resolveTopicIcon(iconName?: string): SvgIconComponent {
  const normalized = iconName?.trim().toLowerCase() ?? '';
  return TOPIC_ICON_MAP[normalized] ?? ExploreOutlinedIcon;
}

/**
 * Clamps a progress value to an integer between 0 and 100.
 */
export function clampProgress(progress: number): number {
  if (!Number.isFinite(progress)) return 0;
  return Math.max(0, Math.min(100, Math.round(progress)));
}

export function isTopicDifficulty(value: string | null | undefined): value is TopicDifficulty {
  return TOPIC_DIFFICULTY_ORDER.includes(value as TopicDifficulty);
}

/**
 * Parses URL search parameters into valid TopicFilters.
 */
export function parseTopicFiltersFromSearch(search: string | URLSearchParams): TopicFilters {
  const params = typeof search === 'string' ? new URLSearchParams(search) : search;
  const category = params.get('category')?.trim();
  const difficulty = params.get('difficulty')?.trim().toLowerCase();

  const filters: TopicFilters = {};
  if (category) {
    filters.category = category;
  }
  if (isTopicDifficulty(difficulty)) {
    filters.difficulty = difficulty;
  }
  return filters;
}

/**
 * Serializes TopicFilters into a URL search string (without leading `?`).
 */
export function buildExploreSearchQuery(filters: TopicFilters): string {
  const params = new URLSearchParams();
  if (filters.category?.trim()) {
    params.set('category', filters.category.trim());
  }
  if (filters.difficulty) {
    params.set('difficulty', filters.difficulty);
  }
  return params.toString();
}
