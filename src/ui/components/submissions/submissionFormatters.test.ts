import { describe, expect, it } from 'vitest';

import { ExecutionStatus } from '../../../services/submissions/submissionsService.constants';

import {
  formatLanguageLabel,
  formatMemory,
  formatRuntime,
  formatSubmissionDate,
  formatTestSummary,
  getStatusDisplay,
} from './submissionFormatters';

describe('submissionFormatters', () => {
  it('maps execution statuses to human-readable labels and colors', () => {
    expect(getStatusDisplay(ExecutionStatus.ACCEPTED)).toEqual({
      label: 'Accepted',
      color: 'success',
    });
    expect(getStatusDisplay(ExecutionStatus.WRONG_ANSWER)).toEqual({
      label: 'Wrong Answer',
      color: 'error',
    });
    expect(getStatusDisplay(ExecutionStatus.TIME_LIMIT_EXCEEDED)).toEqual({
      label: 'Time Limit Exceeded',
      color: 'warning',
    });
    expect(getStatusDisplay('system_error')).toEqual({
      label: 'System Error',
      color: 'warning',
    });
    expect(getStatusDisplay('custom_status')).toEqual({
      label: 'Custom Status',
      color: 'default',
    });
  });

  it('formats supported and unknown languages', () => {
    expect(formatLanguageLabel('javascript')).toBe('JavaScript');
    expect(formatLanguageLabel('python')).toBe('Python');
    expect(formatLanguageLabel('java')).toBe('Java');
    expect(formatLanguageLabel('cpp')).toBe('C++');
    expect(formatLanguageLabel('rust')).toBe('rust');
  });

  it('formats runtime, memory, and test summary', () => {
    expect(formatRuntime(42)).toBe('42 ms');
    expect(formatRuntime(undefined)).toBe('—');
    expect(formatMemory(512)).toBe('512 KB');
    expect(formatMemory(2048)).toBe('2.0 MB');
    expect(formatMemory(undefined)).toBe('—');
    expect(formatTestSummary(8, 10)).toBe('8 / 10');
    expect(formatTestSummary(undefined, 10)).toBe('—');
  });

  it('formats ISO timestamps in the target/local time zone and handles invalid dates', () => {
    const iso = '2026-05-10T18:30:00.000Z';
    const utcFormatted = formatSubmissionDate(iso, { locale: 'en-US', timeZone: 'UTC' });
    const nyFormatted = formatSubmissionDate(iso, {
      locale: 'en-US',
      timeZone: 'America/New_York',
    });

    expect(utcFormatted).toContain('2026');
    expect(utcFormatted).not.toBe(nyFormatted);
    expect(formatSubmissionDate('', { locale: 'en-US' })).toBe('—');
    expect(formatSubmissionDate('not-a-date', { locale: 'en-US' })).toBe('—');

    const withSeconds = formatSubmissionDate(iso, {
      locale: 'en-US',
      timeZone: 'UTC',
      includeSeconds: true,
    });
    expect(withSeconds).toContain('UTC');
  });
});
