// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CodeEditorPanel } from './CodeEditorPanel';
import { getDraftKey } from './draftStorage';
import { STARTER_CODE } from './starterCode';

vi.mock('./CodeEditor', () => ({
  CodeEditor: ({
    value,
    onChange,
    onRun,
    language,
  }: {
    value: string;
    onChange: (v: string) => void;
    onRun?: () => void;
    language: string;
  }) => (
    <textarea
      aria-label={`Code editor (${language})`}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={(event) => {
        if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') onRun?.();
      }}
    />
  ),
}));

const getEditor = () => screen.getByRole('textbox') as HTMLTextAreaElement;

describe('CodeEditorPanel', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('carga el starter code del lenguaje por defecto', () => {
    render(<CodeEditorPanel problemId="1" preferences={{ defaultLanguage: 'python' }} />);
    expect(getEditor().value).toBe(STARTER_CODE.python);
  });

  it('cambia el starter code al cambiar de lenguaje', async () => {
    const user = userEvent.setup();
    render(<CodeEditorPanel problemId="1" />);
    await user.selectOptions(screen.getByLabelText('Language'), 'java');
    expect(getEditor().value).toBe(STARTER_CODE.java);
  });

  it('mantiene el borrador al volver a montar (refresh)', () => {
    const first = render(<CodeEditorPanel problemId="1" />);
    fireEvent.change(getEditor(), { target: { value: 'const a = 1;' } });
    expect(localStorage.getItem(getDraftKey('1', 'javascript'))).toBe('const a = 1;');
    first.unmount();

    render(<CodeEditorPanel problemId="1" />);
    expect(getEditor().value).toBe('const a = 1;');
  });

  it('guarda borradores separados por lenguaje', async () => {
    const user = userEvent.setup();
    render(<CodeEditorPanel problemId="1" />);
    fireEvent.change(getEditor(), { target: { value: 'const js = 1;' } });

    await user.selectOptions(screen.getByLabelText('Language'), 'python');
    fireEvent.change(getEditor(), { target: { value: 'py = 1' } });

    await user.selectOptions(screen.getByLabelText('Language'), 'javascript');
    expect(getEditor().value).toBe('const js = 1;');
  });

  it('pide confirmación antes de resetear', async () => {
    const user = userEvent.setup();
    render(<CodeEditorPanel problemId="1" />);
    fireEvent.change(getEditor(), { target: { value: 'mi código' } });

    await user.click(screen.getByRole('button', { name: 'Reset code' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(getEditor().value).toBe('mi código');

    await user.click(screen.getByRole('button', { name: 'Reset code' }));
    await user.click(screen.getByRole('button', { name: 'Yes, reset' }));
    await vi.waitFor(() => expect(getEditor().value).toBe(STARTER_CODE.javascript));
    expect(localStorage.getItem(getDraftKey('1', 'javascript'))).toBeNull();
  });

  it('funciona y avisa si localStorage falla', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    render(<CodeEditorPanel problemId="1" />);
    fireEvent.change(getEditor(), { target: { value: 'sin guardar' } });
    expect(getEditor().value).toBe('sin guardar');
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('ejecuta con el código y lenguaje actuales', async () => {
    const user = userEvent.setup();
    const onRun = vi.fn();
    render(<CodeEditorPanel problemId="1" onRun={onRun} />);
    fireEvent.change(getEditor(), { target: { value: 'run()' } });
    await user.click(screen.getByRole('button', { name: 'Run' }));
    expect(onRun).toHaveBeenCalledWith({ language: 'javascript', code: 'run()' });
  });

  it('oculta el botón Run cuando se pide', () => {
    render(<CodeEditorPanel problemId="1" hideRunButton />);
    expect(screen.queryByRole('button', { name: 'Run' })).not.toBeInTheDocument();
  });
});
