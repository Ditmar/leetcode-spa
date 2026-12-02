import { ALLOWED_LANGUAGES, ExecutionStatus, type AllowedLanguage } from '../../types/submission';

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

export const MAX_CODE_SIZE_BYTES = getEnvNumber(
  import.meta.env.VITE_MAX_CODE_SIZE_BYTES,
  64 * 1024
);

export { ALLOWED_LANGUAGES, ExecutionStatus, type AllowedLanguage };
