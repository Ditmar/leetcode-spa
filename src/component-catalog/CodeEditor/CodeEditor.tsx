import { indentLess, indentMore } from '@codemirror/commands';
import { indentUnit } from '@codemirror/language';
import { EditorState, Prec } from '@codemirror/state';
import { EditorView, keymap } from '@codemirror/view';
import CodeMirror from '@uiw/react-codemirror';
import { useEffect, useMemo, useRef } from 'react';
import { LANGUAGE_EXTENSIONS } from './languageExtensions';
import type { SupportedLanguage } from './shared';

export interface CodeEditorProps {
  value: string;
  language: SupportedLanguage;
  onChange: (value: string) => void;
  onRun?: () => void;
  fontSize?: number;
  tabSize?: 2 | 4;
  height?: string;
  ariaLabel?: string;
  describedBy?: string;
}

export const CodeEditor = ({
  value,
  language,
  onChange,
  onRun,
  fontSize = 14,
  tabSize = 4,
  height = '400px',
  ariaLabel,
  describedBy,
}: CodeEditorProps) => {
  const onRunRef = useRef(onRun);
  const leaveOnTabRef = useRef(false);

  useEffect(() => {
    onRunRef.current = onRun;
  }, [onRun]);

  const extensions = useMemo(() => {
    const consumeLeave = (): boolean => {
      if (leaveOnTabRef.current) {
        leaveOnTabRef.current = false;
        return true;
      }
      return false;
    };

    return [
      LANGUAGE_EXTENSIONS[language](),
      EditorState.tabSize.of(tabSize),
      indentUnit.of(' '.repeat(tabSize)),
      EditorView.theme({ '&': { fontSize: `${fontSize}px` } }),
      EditorView.contentAttributes.of({
        'aria-label': ariaLabel ?? `Code editor (${language})`,
        ...(describedBy ? { 'aria-describedby': describedBy } : {}),
      }),
      Prec.high(
        keymap.of([
          {
            key: 'Mod-Enter',
            run: () => {
              onRunRef.current?.();
              return true;
            },
          },
          { key: 'Tab', run: (view) => (consumeLeave() ? false : indentMore(view)) },
          { key: 'Shift-Tab', run: (view) => (consumeLeave() ? false : indentLess(view)) },
        ]),
      ),
      Prec.low(
        keymap.of([
          {
            key: 'Escape',
            run: () => {
              leaveOnTabRef.current = true;
              return true;
            },
          },
        ]),
      ),
      EditorView.domEventHandlers({
        blur: () => {
          leaveOnTabRef.current = false;
          return false;
        },
      }),
    ];
  }, [language, tabSize, fontSize, ariaLabel, describedBy]);

  return (
    <CodeMirror
      value={value}
      height={height}
      extensions={extensions}
      onChange={(next) => {
        leaveOnTabRef.current = false;
        onChange(next);
      }}
    />
  );
};
