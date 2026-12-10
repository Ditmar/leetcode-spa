import type { AllowedLanguage, ExecutionStatus } from './submissionsService.constants';
import type { ApiResponse } from '../api/apiClient.types';

export interface TestCase {
  input: string;
  expectedOutput: string;
}

export interface RunPayload {
  problemId: string;
  language: AllowedLanguage;
  code: string;
}

export interface SubmitPayload {
  problemId: string;
  language: AllowedLanguage;
  code: string;
}

export interface SubmissionFilters {
  page?: number;
  limit?: number;
  problemId?: string;
  language?: AllowedLanguage;
  status?: ExecutionStatus;
}

export type TestResult =
  | {
      passed: boolean;
      input?: never;
      expectedOutput?: never;
      actualOutput?: never;
      stdout?: never;
      runtime?: never;
    }
  | {
      passed: boolean;
      input: string;
      expectedOutput: string;
      actualOutput: string;
      stdout?: string;
      runtime?: number;
    };

export interface ExecutionResult {
  status: ExecutionStatus;
  runtime?: number;
  memory?: number;
  testResults: TestResult[];
  stderr?: string;
  stdout?: string;
}

export interface Submission extends ExecutionResult {
  id: string;
  problemId: string;
  language: AllowedLanguage;
  code: string;
  submittedAt: string;
  totalTests: number;
  passedTests: number;
}

export interface SubmissionListResponse {
  items: Submission[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface QueuedSubmissionResponse {
  submissionId: string;
  status: ExecutionStatus.PENDING | ExecutionStatus.RUNNING;
}

export type RunResponse = ApiResponse<ExecutionResult> | ApiResponse<QueuedSubmissionResponse>;
export type SubmitResponse = ApiResponse<Submission> | ApiResponse<QueuedSubmissionResponse>;
