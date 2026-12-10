import {
  ALLOWED_LANGUAGES,
  ExecutionStatus,
  type AllowedLanguage,
} from '../../../services/submissions/submissionsService.constants';

export interface StatusDisplayMeta {
  label: string;
  color: 'success' | 'error' | 'warning' | 'info' | 'default';
}

export const STATUS_DISPLAY_MAP: Record<ExecutionStatus, StatusDisplayMeta> = {
  [ExecutionStatus.ACCEPTED]: { label: 'Accepted', color: 'success' },
  [ExecutionStatus.WRONG_ANSWER]: { label: 'Wrong Answer', color: 'error' },
  [ExecutionStatus.TIME_LIMIT_EXCEEDED]: { label: 'Time Limit Exceeded', color: 'warning' },
  [ExecutionStatus.RUNTIME_ERROR]: { label: 'Runtime Error', color: 'error' },
  [ExecutionStatus.COMPILE_ERROR]: { label: 'Compile Error', color: 'error' },
  [ExecutionStatus.PENDING]: { label: 'Pending', color: 'info' },
  [ExecutionStatus.RUNNING]: { label: 'Running', color: 'info' },
};

export const LANGUAGE_LABELS: Record<AllowedLanguage, string> = {
  javascript: 'JavaScript',
  python: 'Python',
  java: 'Java',
  cpp: 'C++',
};

export const ALL_EXECUTION_STATUSES: readonly ExecutionStatus[] = [
  ExecutionStatus.ACCEPTED,
  ExecutionStatus.WRONG_ANSWER,
  ExecutionStatus.TIME_LIMIT_EXCEEDED,
  ExecutionStatus.RUNTIME_ERROR,
  ExecutionStatus.COMPILE_ERROR,
  ExecutionStatus.PENDING,
  ExecutionStatus.RUNNING,
];

export function getStatusDisplay(status: string): StatusDisplayMeta {
  if (status in STATUS_DISPLAY_MAP) {
    return STATUS_DISPLAY_MAP[status as ExecutionStatus];
  }
  if (status === 'system_error') {
    return { label: 'System Error', color: 'warning' };
  }
  return {
    label: status.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase()),
    color: 'default',
  };
}

export function formatLanguageLabel(language: string): string {
  if ((ALLOWED_LANGUAGES as readonly string[]).includes(language)) {
    return LANGUAGE_LABELS[language as AllowedLanguage];
  }
  return language;
}

export function formatRuntime(runtime?: number): string {
  if (typeof runtime !== 'number' || !Number.isFinite(runtime)) {
    return '—';
  }
  return `${runtime} ms`;
}

export function formatMemory(memory?: number): string {
  if (typeof memory !== 'number' || !Number.isFinite(memory)) {
    return '—';
  }
  if (memory >= 1024) {
    const mb = memory / 1024;
    return `${mb.toFixed(1)} MB`;
  }
  return `${memory} KB`;
}

export function formatTestSummary(passedTests?: number, totalTests?: number): string {
  if (
    typeof passedTests !== 'number' ||
    typeof totalTests !== 'number' ||
    !Number.isFinite(passedTests) ||
    !Number.isFinite(totalTests)
  ) {
    return '—';
  }
  return `${passedTests} / ${totalTests}`;
}

/**
 * Formats an ISO timestamp in the user's local time zone.
 * Pass an explicit `timeZone` only in tests to assert deterministic output.
 */
export function formatSubmissionDate(
  isoDate: string,
  options?: { locale?: string; timeZone?: string; includeSeconds?: boolean }
): string {
  if (!isoDate) {
    return '—';
  }
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  try {
    const formatOptions: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      ...(options?.includeSeconds ? { second: '2-digit', timeZoneName: 'short' } : {}),
      ...(options?.timeZone ? { timeZone: options.timeZone } : {}),
    };
    return new Intl.DateTimeFormat(options?.locale, formatOptions).format(date);
  } catch {
    return date.toLocaleString();
  }
}
