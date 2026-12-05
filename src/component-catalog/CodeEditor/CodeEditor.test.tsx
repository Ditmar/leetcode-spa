// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { CodeEditor } from './CodeEditor';

beforeAll(() => {
  const emptyRect = { x: 0, y: 0, width: 0, height: 0, top: 0, left: 0, bottom: 0, right: 0 };
  Range.prototype.getBoundingClientRect = () => ({ ...emptyRect, toJSON: () => ({}) }) as DOMRect;
  Range.prototype.getClientRects = () =>
    ({ length: 0, item: () => null, [Symbol.iterator]: function* () {} }) as unknown as DOMRectList;
});

describe('CodeEditor', () => {
  afterEach(() => cleanup());

  it('muestra el código y expone un textbox accesible', () => {
    render(<CodeEditor value="const a = 1;" language="javascript" onChange={vi.fn()} />);
    const textbox = screen.getByRole('textbox', { name: 'Code editor (javascript)' });
    expect(textbox).toHaveTextContent('const a = 1;');
  });

  it('enlaza la ayuda de atajos con aria-describedby', () => {
    render(<CodeEditor value="" language="python" onChange={vi.fn()} describedBy="help-1" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-describedby', 'help-1');
  });

  it.each(['javascript', 'python', 'java', 'cpp'] as const)('renderiza %s', (language) => {
    render(<CodeEditor value="x" language={language} onChange={vi.fn()} />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });
});
