import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import TestChoiceQuestion from './TestChoiceQuestion';

const options = [
  { id: 'a', label: 'First' },
  { id: 'b', label: 'Second' },
];

describe('test choice question', () => {
  it('supports single-choice arrow keys and keeps separate questions independent', async () => {
    function Questions() {
      const [first, setFirst] = useState<string[]>([]);
      const [second, setSecond] = useState<string[]>([]);
      return (
        <>
          <TestChoiceQuestion
            prompt="Question one"
            mode="single"
            options={options}
            selected={first}
            onChange={setFirst}
          />
          <TestChoiceQuestion
            prompt="Question two"
            mode="single"
            options={options}
            selected={second}
            onChange={setSecond}
          />
        </>
      );
    }
    const user = userEvent.setup();
    render(<Questions />);
    await user.tab();
    await user.keyboard(' ');
    await user.keyboard('{ArrowDown}');
    expect(screen.getAllByRole('radio', { name: 'Second' })[0]).toBeChecked();
    expect(screen.getAllByRole('radio', { name: 'First' })[0]).not.toBeChecked();
    expect(screen.getAllByRole('radio', { name: 'Second' })[1]).not.toBeChecked();
    expect(screen.getByRole('radiogroup', { name: 'Question one' })).toBeInTheDocument();
  });
  it('restores multiple selections and toggles one without clearing the other', async () => {
    function Question() {
      const [selected, setSelected] = useState(['a', 'b']);
      return (
        <TestChoiceQuestion
          prompt="Choose all"
          mode="multiple"
          options={options}
          selected={selected}
          onChange={setSelected}
        />
      );
    }
    render(<Question />);
    await userEvent.click(screen.getByRole('checkbox', { name: 'First' }));
    expect(screen.getByRole('checkbox', { name: 'First' })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Second' })).toBeChecked();
    expect(screen.getByRole('group', { name: 'Choose all' })).toBeInTheDocument();
  });
  it('locks answers when disabled and renders labels as plain text', async () => {
    const onChange = vi.fn();
    render(
      <TestChoiceQuestion
        prompt="<script>prompt</script>"
        mode="multiple"
        options={[{ id: 'a', label: '<img src=x>' }]}
        selected={['a']}
        onChange={onChange}
        disabled
      />
    );
    const checkbox = screen.getByRole('checkbox', { name: '<img src=x>' });
    expect(checkbox).toBeDisabled();
    await userEvent.click(checkbox);
    expect(onChange).not.toHaveBeenCalled();
    expect(document.querySelector('script, img')).toBeNull();
  });
  it('drops stale restored identifiers before emitting the next answer', async () => {
    const onChange = vi.fn();
    render(
      <TestChoiceQuestion
        prompt="Choose"
        mode="multiple"
        options={options}
        selected={['stale', 'a', 'a']}
        onChange={onChange}
      />
    );
    await userEvent.click(screen.getByRole('checkbox', { name: 'Second' }));
    expect(onChange).toHaveBeenCalledWith(['a', 'b']);
  });
});
