const getEnvNumber = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);

  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const POLLING_INTERVAL_MS = getEnvNumber(import.meta.env.VITE_POLLING_INTERVAL_MS, 1000);

export const POLLING_BACKOFF_STEP_MS = getEnvNumber(
  import.meta.env.VITE_POLLING_BACKOFF_STEP_MS,
  500
);

export const MAX_POLLING_INTERVAL_MS = getEnvNumber(
  import.meta.env.VITE_MAX_POLLING_INTERVAL_MS,
  5000
);

export const MAX_POLL_ATTEMPTS = getEnvNumber(import.meta.env.VITE_MAX_POLL_ATTEMPTS, 20);

export const MAX_CODE_SIZE_BYTES = Math.min(
  20_000,
  getEnvNumber(import.meta.env.VITE_MAX_CODE_SIZE_BYTES, 20_000)
);

export const ALLOWED_LANGUAGES = ['javascript', 'python', 'java', 'cpp'] as const;

export type AllowedLanguage = (typeof ALLOWED_LANGUAGES)[number];

export enum ExecutionStatus {
  SYSTEM_ERROR = 'system_error',
  ACCEPTED = 'accepted',
  WRONG_ANSWER = 'wrong_answer',
  TIME_LIMIT_EXCEEDED = 'time_limit_exceeded',
  RUNTIME_ERROR = 'runtime_error',
  COMPILE_ERROR = 'compile_error',
  PENDING = 'pending',
  RUNNING = 'running',
}
