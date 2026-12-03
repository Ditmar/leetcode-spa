import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ExecutionStatus } from '../../../services/submissions/submissionsService.constants';
import MuiThemeProvider from '../../../style-library/provider/MuiThemeProvider';

import { SubmissionDetailContent } from './SubmissionDetailView';
import { readEditorDraft } from './submissionsUtils';

import type { Submission } from '../../../services/submissions/submissionsService.types';

const mockGetById = vi.fn();
const mockHydrateFromServer = vi.fn();

vi.mock('../../../services/submissions/submissionsService', () => ({
  submissionsService: {
    getById: (...args: unknown[]) => mockGetById(...args),
  },
}));

vi.mock('../../../services/auth/authService.active', () => ({
  default: {
    hydrateFromServer: (...args: unknown[]) => mockHydrateFromServer(...args),
  },
}));

const sampleSubmission: Submission = {
  id: 'sub-42',
  problemId: 12,
  language: 'javascript',
  code: 'function solve(n) {\n  return n * 2;\n}',
  status: ExecutionStatus.WRONG_ANSWER,
  runtime: 24,
  memory: 4096,
  stderr: 'AssertionError on case 2',
  testResults: [
    { input: '2', expectedOutput: '4', actualOutput: '4', passed: true },
    { input: '3', expectedOutput: '9', actualOutput: '6', passed: false },
  ],
  submittedAt: '2026-12-03T12:30:00.000Z',
  totalTests: 2,
  passedTests: 1,
};

function renderWithTheme(ui: React.ReactElement) {
  return render(<MuiThemeProvider>{ui}</MuiThemeProvider>);
}

describe('SubmissionDetailView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.sessionStorage.clear();
    mockHydrateFromServer.mockResolvedValue(null);
  });

  it('renders read-only code, test case results, stderr, and Open in editor action', () => {
    renderWithTheme(
      <SubmissionDetailContent submissionId="sub-42" initialSubmission={sampleSubmission} />
    );

    expect(screen.getByRole('link', { name: /Back to submissions/i })).toHaveAttribute(
      'href',
      '/submissions'
    );
    expect(screen.getByText('Problem #12 Submission')).toBeInTheDocument();
    expect(screen.getByText('Wrong Answer')).toBeInTheDocument();
    expect(screen.getByText(/function solve\(n\)/)).toBeInTheDocument();
    expect(screen.getByText('AssertionError on case 2')).toBeInTheDocument();
    expect(screen.getByText('Case #1')).toBeInTheDocument();
    expect(screen.getByText('Case #2')).toBeInTheDocument();

    const openBtn = screen.getByRole('link', { name: /Open in editor/i });
    expect(openBtn).toHaveAttribute('href', '/problems/12?submissionId=sub-42');
    fireEvent.click(openBtn);
    expect(readEditorDraft(12)).toEqual({
      code: sampleSubmission.code,
      language: 'javascript',
      submissionId: 'sub-42',
    });
  });

  it('prompts sign in when unauthenticated', async () => {
    renderWithTheme(<SubmissionDetailContent submissionId="sub-42" initialUnauthenticated />);

    await waitFor(() => {
      expect(screen.getByText('Sign in required')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
        'href',
        '/login?redirect=/submissions/sub-42'
      );
    });
  });
});
