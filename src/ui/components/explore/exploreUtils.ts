import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import CodeOutlinedIcon from '@mui/icons-material/CodeOutlined';
import DataArrayOutlinedIcon from '@mui/icons-material/DataArrayOutlined';
import ExploreOutlinedIcon from '@mui/icons-material/ExploreOutlined';
import FunctionsOutlinedIcon from '@mui/icons-material/FunctionsOutlined';
import HubOutlinedIcon from '@mui/icons-material/HubOutlined';
import SortOutlinedIcon from '@mui/icons-material/SortOutlined';

import type { TopicDifficulty, TopicFilters } from '../../../services/explore/exploreService.types';
import type { SvgIconComponent } from '@mui/icons-material';

export const TOPIC_DIFFICULTY_ORDER: readonly TopicDifficulty[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
];

export const TOPIC_DIFFICULTY_COLORS: Record<TopicDifficulty, 'success' | 'warning' | 'error'> = {
  Beginner: 'success',
  Intermediate: 'warning',
  Advanced: 'error',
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
  const difficulty = params.get('difficulty')?.trim();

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
