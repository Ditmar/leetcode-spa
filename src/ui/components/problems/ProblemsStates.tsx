import Button from '@mui/material/Button';

import { EmptyState } from '../../../component-catalog/AsyncStates/EmptyState';
import { ErrorState } from '../../../component-catalog/AsyncStates/ErrorState';
import { ListSkeleton } from '../../../component-catalog/AsyncStates/Skeletons';

import type { ApiError } from '../../../services/api/apiClient.types';

/*
 * Shared loading, empty and error states for the problems page.
 */

export function ProblemsLoadingState({ rows = 8 }: { rows?: number }) {
  return <ListSkeleton count={rows} />;
}

export interface ProblemsEmptyStateProps {
  actionLabel?: string;
  onAction?: () => void;
}

export function ProblemsEmptyState({ actionLabel, onAction }: ProblemsEmptyStateProps) {
  return (
    <EmptyState
      title="No problems found"
      description="Try another search or remove some filters."
      action={
        actionLabel && onAction ? (
          <Button variant="outlined" onClick={onAction}>
            {actionLabel}
          </Button>
        ) : undefined
      }
    />
  );
}

export interface ProblemsErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function ProblemsErrorState({ message, onRetry }: ProblemsErrorStateProps) {
  const error: ApiError = {
    message,
    code: 'PROBLEMS_LOAD_ERROR',
    status: 500,
  };

  return <ErrorState error={error} onRetry={onRetry} />;
}
