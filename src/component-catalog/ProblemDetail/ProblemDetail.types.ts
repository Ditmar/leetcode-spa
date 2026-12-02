import type { ApiError, ProblemDetail } from '../../types';

export interface ProblemDetailProps {
  problem?: ProblemDetail | null;
  loading?: boolean;
  error?: ApiError | null;
  onRetry?: () => void;
}
