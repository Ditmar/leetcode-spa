import type { ApiResponse } from '../../types/api';
import type { ExecutionResult, QueuedSubmissionResponse, Submission } from '../../types/submission';

export type {
  AllowedLanguage,
  ExecutionResult,
  ExecutionStatus,
  QueuedSubmissionResponse,
  RunPayload,
  Submission,
  SubmissionFilters,
  SubmissionListResponse,
  SubmissionProgressStatus,
  SubmitPayload,
  TestCase,
  TestResult,
} from '../../types/submission';

export type RunResponse = ApiResponse<ExecutionResult> | ApiResponse<QueuedSubmissionResponse>;
export type SubmitResponse = ApiResponse<Submission> | ApiResponse<QueuedSubmissionResponse>;
