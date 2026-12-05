import { EditorView } from '@codemirror/view';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, expect, it, vi } from 'vitest';

import { CodeEditor } from '../../../component-catalog/CodeEditor/CodeEditor';

import { createAttemptEditor } from './createAttemptEditor';
import TestAttempt from './TestAttempt';

import type { AttemptTransport } from '../../../services/tests/testAttempt.types';

beforeAll(() => {
  const rect = { x: 0, y: 0, width: 0, height: 0, top: 0, left: 0, bottom: 0, right: 0 };
  Range.prototype.getBoundingClientRect = () => ({ ...rect, toJSON: () => ({}) }) as DOMRect;
  Range.prototype.getClientRects = () =>
    ({ length: 0, item: () => null, [Symbol.iterator]: function* () {} }) as unknown as DOMRectList;
});

it('saves real CodeMirror edits, freezes late callbacks during submission and displays the transport result', async () => {
  const Editor = createAttemptEditor(CodeEditor);
  let complete!: () => void;
  const transport: AttemptTransport = {
    resume: vi.fn().mockResolvedValue({
      id: 'session',
      remainingSeconds: () => 60,
      answers: [{ questionId: 'program', code: 'print(1)', language: 'python' }],
      questions: [{ id: 'program', prompt: 'Solve it', type: 'programming', options: [] }],
    }),
    save: vi.fn().mockResolvedValue(undefined),
    submit: vi.fn().mockImplementation(
      () =>
        new Promise((resolve) => {
          complete = () =>
            resolve({
              submissionId: 'result',
              score: 1,
              maxScore: 1,
              percentage: 100,
              passed: true,
              breakdown: { correct: 1, incorrect: 0, total: 1 },
            });
        })
    ),
  };
  render(<TestAttempt transport={transport} Editor={Editor} />);
  const textbox = await screen.findByRole('textbox', { name: 'Programming answer' });
  expect(textbox).toHaveTextContent('print(1)');
  const view = EditorView.findFromDOM(textbox);
  expect(view).not.toBeNull();
  act(() => {
    view!.dispatch({ changes: { from: 0, to: view!.state.doc.length, insert: 'print(2)' } });
  });
  await waitFor(() =>
    expect(transport.save).toHaveBeenCalledWith(
      'session',
      [{ questionId: 'program', code: 'print(2)', language: 'python' }],
      expect.any(AbortSignal)
    )
  );
  await userEvent.click(screen.getByRole('button', { name: 'Submit test' }));
  await userEvent.click(screen.getByRole('button', { name: 'Confirm submission' }));
  await waitFor(() => expect(transport.submit).toHaveBeenCalledOnce());
  expect(screen.getByTestId('attempt-editor-boundary')).toHaveAttribute('inert');
  // A queued library callback cannot modify the submitted session snapshot.
  act(() => {
    view!.dispatch({ changes: { from: 0, to: view!.state.doc.length, insert: 'late' } });
  });
  expect(vi.mocked(transport.submit).mock.calls[0][1]).toEqual([
    { questionId: 'program', code: 'print(2)', language: 'python' },
  ]);
  await act(async () => {
    complete();
  });
  expect(await screen.findByRole('heading', { name: 'Test result' })).toBeInTheDocument();
  expect(screen.getByText('Passed')).toBeInTheDocument();
  const leave = new Event('beforeunload', { cancelable: true });
  fireEvent(window, leave);
  expect(leave.defaultPrevented).toBe(false);
});
