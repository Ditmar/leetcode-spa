import ClearIcon from '@mui/icons-material/Clear';
import ExploreOutlinedIcon from '@mui/icons-material/ExploreOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Select from '@mui/material/Select';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Alert } from '../../component-catalog/Alert/Alert';
import authService from '../../services/auth/authService.active';
import { AUTH_SIGN_IN_EVENT, AUTH_SIGN_OUT_EVENT } from '../../services/auth/authService.constants';
import { exploreService } from '../../services/explore/exploreService';
import ClientOnlyMuiProvider from '../../style-library/ClientOnlyMuiProvider';

import {
  TOPIC_DIFFICULTY_ORDER,
  buildExploreSearchQuery,
  formatTopicDifficultyLabel,
} from './explore/exploreUtils';
import { TopicCard } from './explore/TopicCard';

import type {
  ExploreTopic,
  FiltersMetadata,
  TopicDifficulty,
  TopicFilters,
} from '../../services/explore/exploreService.types';

export interface ExplorePageProps {
  initialTopics?: ExploreTopic[];
  initialMetadata?: FiltersMetadata;
  initialFilters?: TopicFilters;
  initialError?: string | null;
}

const EMPTY_FILTERS: TopicFilters = {};

const DEFAULT_METADATA: FiltersMetadata = {
  categories: [],
  difficulties: [...TOPIC_DIFFICULTY_ORDER],
};

function syncUrlFilters(filters: TopicFilters) {
  if (typeof window === 'undefined') return;
  const query = buildExploreSearchQuery(filters);
  const nextUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname;
  window.history.replaceState(null, '', nextUrl);
}

/**
 * Interactive Explore topics catalog with category/difficulty filters and progress bars.
 * Exported separately so unit tests can render it directly inside MuiThemeProvider.
 */
export function ExploreContent({
  initialTopics,
  initialMetadata,
  initialFilters = EMPTY_FILTERS,
  initialError = null,
}: ExplorePageProps) {
  const [topics, setTopics] = useState<ExploreTopic[]>(initialTopics ?? []);
  const [metadata, setMetadata] = useState<FiltersMetadata>(initialMetadata ?? DEFAULT_METADATA);
  const [filters, setFilters] = useState<TopicFilters>(initialFilters);
  const [loading, setLoading] = useState<boolean>(initialTopics === undefined && !initialError);
  const [error, setError] = useState<string | null>(initialError);
  const requestIdRef = useRef<number>(0);

  const loadTopicsAndMetadata = useCallback(
    async (nextFilters: TopicFilters, includeMetadata: boolean) => {
      const reqId = ++requestIdRef.current;
      setLoading(true);
      setError(null);
      try {
        const [loadedTopics, loadedMetadata] = await Promise.all([
          exploreService.getTopics(nextFilters),
          includeMetadata ? exploreService.getFiltersMetadata() : Promise.resolve(null),
        ]);
        if (reqId !== requestIdRef.current) return;
        setTopics(Array.isArray(loadedTopics) ? loadedTopics : []);
        if (loadedMetadata) {
          setMetadata(loadedMetadata);
        }
      } catch {
        if (reqId !== requestIdRef.current) return;
        setError('Unable to load Explore topics right now.');
      } finally {
        if (reqId === requestIdRef.current) {
          setLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    let cancelled = false;

    async function initOnClient() {
      if (initialError) {
        return;
      }

      if (initialTopics === undefined) {
        await loadTopicsAndMetadata(initialFilters, true);
        return;
      }

      const initialReqId = requestIdRef.current;
      try {
        const session = await authService.hydrateFromServer();
        if (cancelled || !session || initialReqId !== requestIdRef.current) return;
        const refreshed = await exploreService.getTopics(initialFilters);
        if (cancelled || initialReqId !== requestIdRef.current) return;
        setTopics(Array.isArray(refreshed) ? refreshed : []);
      } catch {
        // Keep SSR topics when background auth check fails.
      }
    }

    void initOnClient();

    return () => {
      cancelled = true;
    };
  }, [initialError, initialFilters, initialTopics, loadTopicsAndMetadata]);

  useEffect(() => {
    function handleAuthChange() {
      void loadTopicsAndMetadata(filters, false);
    }

    window.addEventListener(AUTH_SIGN_IN_EVENT, handleAuthChange);
    window.addEventListener(AUTH_SIGN_OUT_EVENT, handleAuthChange);
    return () => {
      window.removeEventListener(AUTH_SIGN_IN_EVENT, handleAuthChange);
      window.removeEventListener(AUTH_SIGN_OUT_EVENT, handleAuthChange);
    };
  }, [filters, loadTopicsAndMetadata]);

  const applyFilters = async (nextFilters: TopicFilters) => {
    setFilters(nextFilters);
    syncUrlFilters(nextFilters);
    await loadTopicsAndMetadata(nextFilters, false);
  };

  const handleCategoryChange = (value: string) => {
    const nextFilters: TopicFilters = { ...filters };
    if (value) {
      nextFilters.category = value;
    } else {
      delete nextFilters.category;
    }
    void applyFilters(nextFilters);
  };

  const handleDifficultyChange = (value: string) => {
    const nextFilters: TopicFilters = { ...filters };
    if (value) {
      nextFilters.difficulty = value as TopicDifficulty;
    } else {
      delete nextFilters.difficulty;
    }
    void applyFilters(nextFilters);
  };

  const hasActiveFilters = Boolean(filters.category || filters.difficulty);
  const categories = metadata.categories;
  const difficulties =
    metadata.difficulties.length > 0
      ? [...metadata.difficulties].sort((a, b) => {
          const orderA = TOPIC_DIFFICULTY_ORDER.indexOf(a);
          const orderB = TOPIC_DIFFICULTY_ORDER.indexOf(b);
          const rankA = orderA === -1 ? Number.MAX_SAFE_INTEGER : orderA;
          const rankB = orderB === -1 ? Number.MAX_SAFE_INTEGER : orderB;
          return rankA !== rankB ? rankA - rankB : a.localeCompare(b);
        })
      : [...TOPIC_DIFFICULTY_ORDER];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <ExploreOutlinedIcon color="primary" fontSize="large" aria-hidden="true" />
        <Box>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
            Explore Topics
          </Typography>
          <Typography variant="body2" sx={{ color: 'var(--muted-foreground)' }}>
            Follow structured topic tracks, track your solved progress, and practice step by step.
          </Typography>
        </Box>
      </Box>

      {/* Filters bar */}
      <Paper
        variant="outlined"
        sx={{
          p: 2,
          bgcolor: 'var(--card)',
          borderColor: 'var(--border)',
          borderRadius: 2,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 2,
        }}
      >
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel id="explore-category-label">Category</InputLabel>
          <Select
            labelId="explore-category-label"
            label="Category"
            value={filters.category ?? ''}
            onChange={(e) => handleCategoryChange(e.target.value)}
          >
            <MenuItem value="">All categories</MenuItem>
            {categories.map((category) => (
              <MenuItem key={category} value={category}>
                {category}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel id="explore-difficulty-label">Difficulty</InputLabel>
          <Select
            labelId="explore-difficulty-label"
            label="Difficulty"
            value={filters.difficulty ?? ''}
            onChange={(e) => handleDifficultyChange(e.target.value)}
          >
            <MenuItem value="">All difficulties</MenuItem>
            {difficulties.map((difficulty) => (
              <MenuItem key={difficulty} value={difficulty}>
                {formatTopicDifficultyLabel(difficulty)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {hasActiveFilters && (
          <Button
            size="small"
            variant="text"
            startIcon={<ClearIcon fontSize="small" />}
            onClick={() => void applyFilters({})}
          >
            Clear filters
          </Button>
        )}
      </Paper>

      {/* Content states */}
      {loading ? (
        <Box
          data-testid="explore-loading"
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
            gap: 2.5,
          }}
        >
          {Array.from({ length: 6 }, (_, idx) => (
            <Skeleton key={idx} variant="rounded" height={240} />
          ))}
        </Box>
      ) : error ? (
        <Alert severity="error" title="Could not load topics">
          <Box component="span" sx={{ display: 'block', mb: 1.5 }}>
            {error}
          </Box>
          <Button
            variant="outlined"
            size="small"
            onClick={() => void loadTopicsAndMetadata(filters, true)}
          >
            Retry
          </Button>
        </Alert>
      ) : topics.length === 0 ? (
        <Alert severity="info" title="No topics found">
          <Box component="span" sx={{ display: 'block', mb: hasActiveFilters ? 1.5 : 0 }}>
            {hasActiveFilters
              ? 'No explore topics match the selected filters.'
              : 'No explore topics are available yet.'}
          </Box>
          {hasActiveFilters && (
            <Button variant="outlined" size="small" onClick={() => void applyFilters({})}>
              Reset filters
            </Button>
          )}
        </Alert>
      ) : (
        <Box
          data-testid="explore-topics-grid"
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
            gap: 2.5,
          }}
        >
          {topics.map((topic) => (
            <TopicCard key={topic.id} topic={topic} />
          ))}
        </Box>
      )}
    </Box>
  );
}

/**
 * Interactive Explore page island wrapped in ClientOnlyMuiProvider.
 */
export default function ExplorePage(props: ExplorePageProps) {
  return (
    <ClientOnlyMuiProvider>
      <ExploreContent {...props} />
    </ClientOnlyMuiProvider>
  );
}
