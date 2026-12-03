import type { IsoDateTimeString, PaginatedResponse, UUID } from './common';

export const ALLOWED_LANGUAGES = ['javascript', 'python', 'java', 'cpp'] as const;

export type AllowedLanguage = (typeof ALLOWED_LANGUAGES)[number];

export enum ExecutionStatus {
  ACCEPTED = 'accepted',
  WRONG_ANSWER = 'wrong_answer',
  TIME_LIMIT_EXCEEDED = 'time_limit_exceeded',
  RUNTIME_ERROR = 'runtime_error',
  COMPILE_ERROR = 'compile_error',
  PENDING = 'pending',
  RUNNING = 'running',
}

export interface TestCase {
  input: string;
  expectedOutput: string;
}

export interface RunPayload {
  problemId: UUID;
  language: AllowedLanguage;
  code: string;
  testCases?: TestCase[];
}

export interface SubmitPayload {
  problemId: UUID;
  language: AllowedLanguage;
  code: string;
}

export interface SubmissionFilters {
  page?: number;
  pageSize?: number;
  problemId?: UUID;
  language?: AllowedLanguage;
  status?: ExecutionStatus;
}

export interface TestResult {
  input: string;
  expectedOutput: string;
  actualOutput: string;
  passed: boolean;
  runtime?: number;
}

export interface ExecutionResult {
  status: ExecutionStatus;
  runtime?: number;
  memory?: number;
  testResults: TestResult[];
  stderr?: string;
  stdout?: string;
}

export interface Submission extends ExecutionResult {
  id: UUID;
  problemId: UUID;
  problemTitle?: string;
  language: AllowedLanguage;
  code: string;
  submittedAt: IsoDateTimeString;
  totalTests: number;
  passedTests: number;
}

export type SubmissionListResponse = PaginatedResponse<Submission>;

export interface QueuedSubmissionResponse {
  submissionId: UUID;
  status: ExecutionStatus.PENDING | ExecutionStatus.RUNNING;
}

export type SubmissionProgressStatus = ExecutionStatus.PENDING | ExecutionStatus.RUNNING;
