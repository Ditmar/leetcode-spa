import '@testing-library/jest-dom/vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { submissionsService } from '../../../services/submissions/submissionsService';
import { ExecutionStatus } from '../../../services/submissions/submissionsService.constants';

import { ProblemExecution } from './ProblemExecution';

import type { ProblemDetail } from '../../../services/problems/problemsService.types';
import type { ExecutionResult } from '../../../services/submissions/submissionsService.types';

vi.mock('../../../services/submissions/submissionsService', () => ({
  submissionsService: { run: vi.fn(), submit: vi.fn(), waitForResult: vi.fn() },
}));
vi.mock('../../../component-catalog/CodeEditor/CodeEditor', () => ({
  CodeEditor: ({ value, onChange }: { value: string; onChange: (value: string) => void }) => (
    <textarea aria-label="Code" value={value} onChange={(event) => onChange(event.target.value)} />
  ),
}));
const problem: ProblemDetail = {
  id: '00000000-0000-4000-8000-000000000001',
  number: 1,
  title: 'Add',
  difficulty: 'Easy',
  tags: [],
  description: 'Add',
  examples: [],
  constraints: [],
  functionName: 'add',
  starterCodes: [
    { language: 'javascript', code: 'function add(a,b) {}' },
    { language: 'python', code: 'def add(a,b): pass' },
    { language: 'java', code: 'class Solution {}' },
  ],
};
const accepted: ExecutionResult = {
  status: ExecutionStatus.ACCEPTED,
  testResults: [
    { passed: true, input: '[1,2]', expectedOutput: '3', actualOutput: '3' },
    { passed: true },
  ],
};

describe('ProblemExecution', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
  });
  it('sends the edited code once and renders private results without fabricated fields', async () => {
    let finish!: (value: ExecutionResult) => void;
    vi.mocked(submissionsService.run).mockImplementation(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        })
    );
    render(<ProblemExecution problem={problem} onSubmitted={vi.fn()} />);
    const editor = await screen.findByLabelText('Code');
    fireEvent.change(editor, { target: { value: 'function add(a,b) {return a+b;}' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run' }));
    fireEvent.click(screen.getByRole('button', { name: 'Run' }));
    expect(submissionsService.run).toHaveBeenCalledTimes(1);
    expect(submissionsService.run).toHaveBeenCalledWith(
      { problemId: problem.id, language: 'javascript', code: 'function add(a,b) {return a+b;}' },
      expect.any(AbortSignal),
      expect.any(Function)
    );
    await act(async () => finish(accepted));
    expect(screen.getByText('Private test case')).toBeInTheDocument();
    expect(screen.getByText('Expected: 3')).toBeInTheDocument();
  });
  it('recovers a saved request by ID after polling fails, without a second POST', async () => {
    vi.mocked(submissionsService.run).mockImplementation(async (_payload, _signal, onQueued) => {
      onQueued?.('00000000-0000-4000-8000-000000000002');
      throw new Error('network');
    });
    vi.mocked(submissionsService.waitForResult).mockResolvedValue({
      ...accepted,
      id: '00000000-0000-4000-8000-000000000002',
      problemId: problem.id,
      language: 'javascript',
      code: 'x',
      submittedAt: new Date().toISOString(),
      totalTests: 2,
      passedTests: 2,
    });
    render(<ProblemExecution problem={problem} onSubmitted={vi.fn()} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Run' }));
    await screen.findByText(/Your request was saved/);
    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Check result' }));
    await waitFor(() => expect(submissionsService.waitForResult).toHaveBeenCalledTimes(1));
    expect(submissionsService.run).toHaveBeenCalledTimes(1);
    expect(submissionsService.submit).not.toHaveBeenCalled();
  });
  it('aborts polling when the workspace unmounts', async () => {
    vi.mocked(submissionsService.run).mockImplementation(() => new Promise(() => {}));
    const view = render(<ProblemExecution problem={problem} onSubmitted={vi.fn()} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Run' }));
    const signal = vi.mocked(submissionsService.run).mock.calls[0][1];
    view.unmount();
    expect(signal?.aborted).toBe(true);
  });
  it('does not offer execution for a problem without a configured function', () => {
    render(<ProblemExecution problem={{ ...problem, functionName: null }} onSubmitted={vi.fn()} />);
    expect(screen.getByText(/not configured/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Submit' })).not.toBeInTheDocument();
  });
});
