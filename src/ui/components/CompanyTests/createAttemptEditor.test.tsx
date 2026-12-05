import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { createAttemptEditor } from './createAttemptEditor';

import type { SharedAttemptEditorProps } from './createAttemptEditor';

let sharedProps: SharedAttemptEditorProps;
function SharedEditor(props: SharedAttemptEditorProps) {
  sharedProps = props;
  return (
    <textarea
      aria-label={props.ariaLabel}
      aria-describedby={props.describedBy}
      value={props.value}
      onChange={(event) => props.onChange(event.target.value)}
    />
  );
}
const Editor = createAttemptEditor(SharedEditor);

describe('shared editor attempt bridge', () => {
  it('keeps the current code when changing language and passes controlled edits to the session', async () => {
    function Attempt() {
      const [answer, setAnswer] = useState({ code: 'print(1)', language: 'python' });
      return (
        <Editor
          value={answer.code}
          language={answer.language}
          disabled={false}
          onChange={(code, language) => setAnswer({ code, language })}
        />
      );
    }
    render(<Attempt />);
    expect(screen.getByRole('textbox', { name: 'Programming answer' })).toHaveValue('print(1)');
    await userEvent.click(screen.getByRole('combobox', { name: 'Answer language' }));
    await userEvent.click(screen.getByRole('option', { name: 'javascript' }));
    expect(sharedProps.language).toBe('javascript');
    expect(screen.getByRole('textbox', { name: 'Programming answer' })).toHaveValue('print(1)');
    fireEvent.change(screen.getByRole('textbox', { name: 'Programming answer' }), {
      target: { value: 'return 1' },
    });
    expect(screen.getByRole('textbox', { name: 'Programming answer' })).toHaveValue('return 1');
  });
  it('locks native interaction and rejects a late shared-editor callback after expiry', () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <Editor value="saved" language="python" disabled={false} onChange={onChange} />
    );
    rerender(<Editor value="saved" language="python" disabled onChange={onChange} />);
    expect(screen.getByTestId('attempt-editor-boundary')).toHaveAttribute('inert');
    expect(screen.getByRole('combobox', { name: 'Answer language' })).toHaveAttribute(
      'aria-disabled',
      'true'
    );
    sharedProps.onChange('late edit');
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('locked');
  });
  it('does not silently reinterpret an unsupported restored language', () => {
    const onChange = vi.fn();
    render(<Editor value="original" language="unknown" disabled={false} onChange={onChange} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Your code has been retained');
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });
});
