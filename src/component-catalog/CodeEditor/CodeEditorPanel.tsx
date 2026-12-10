import { Box, Button, Stack, TextField, Typography } from '@mui/material';
import { useEffect, useId, useState } from 'react';

import { CodeEditor } from './CodeEditor';
import { ConfirmDialog } from './ConfirmDialog';
import {
  ALLOWED_LANGUAGES,
  LANGUAGE_LABELS,
  type EditorPreferences,
  type SupportedLanguage,
} from './shared';
import { STARTER_CODE } from './starterCode';
import { useCodeDraft } from './useCodeDraft';

export interface CodeEditorPanelProps {
  problemId: string;
  preferences?: Partial<EditorPreferences>;
  starterCode?: Partial<Record<SupportedLanguage, string>>;
  onRun?: (payload: { language: SupportedLanguage; code: string }) => void;
  hideRunButton?: boolean;
}

export const CodeEditorPanel = ({
  problemId,
  preferences,
  starterCode,
  onRun,
  hideRunButton,
}: CodeEditorPanelProps) => {
  const helpId = useId();
  const [language, setLanguage] = useState<SupportedLanguage>(
    preferences?.defaultLanguage ?? 'javascript'
  );
  const [confirmReset, setConfirmReset] = useState(false);
  const [pendingLanguage, setPendingLanguage] = useState<SupportedLanguage | null>(null);

  const starter = starterCode?.[language] ?? STARTER_CODE[language];
  const { code, setCode, reset, saveFailed, isModified } = useCodeDraft(
    problemId,
    language,
    starter
  );

  const hasUnsavedCode = saveFailed && isModified;

  useEffect(() => {
    if (!hasUnsavedCode) return undefined;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [hasUnsavedCode]);

  const handleLanguageChange = (next: SupportedLanguage) => {
    if (next === language) return;
    if (hasUnsavedCode) {
      setPendingLanguage(next);
      return;
    }
    setLanguage(next);
  };

  const handleRun = () => onRun?.({ language, code });

  return (
    <Box>
      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1 }}>
        <TextField
          select
          size="small"
          label="Language"
          value={language}
          onChange={(event) => handleLanguageChange(event.target.value as SupportedLanguage)}
          slotProps={{ select: { native: true } }}
          sx={{ minWidth: 150 }}
        >
          {ALLOWED_LANGUAGES.map((lang) => (
            <option key={lang} value={lang}>
              {LANGUAGE_LABELS[lang]}
            </option>
          ))}
        </TextField>
        <Button variant="outlined" color="inherit" onClick={() => setConfirmReset(true)}>
          Reset code
        </Button>
        <Box sx={{ flexGrow: 1 }} />
        {!hideRunButton && (
          <Button variant="contained" onClick={handleRun} disabled={!onRun}>
            Run
          </Button>
        )}
      </Stack>

      <CodeEditor
        value={code}
        language={language}
        onChange={setCode}
        onRun={handleRun}
        fontSize={preferences?.editorFontSize}
        tabSize={preferences?.editorTabSize}
        describedBy={helpId}
      />

      <Typography id={helpId} variant="caption" color="text.secondary" component="p" sx={{ mt: 1 }}>
        Run: Ctrl/Cmd + Enter. To leave the editor with the keyboard, press Esc, then Tab.
      </Typography>
      {saveFailed && (
        <Typography role="alert" variant="caption" color="error" component="p">
          Your browser blocked saving. Copy your code before leaving this page.
        </Typography>
      )}

      <ConfirmDialog
        open={confirmReset}
        title="Reset code?"
        description={`This will replace your ${LANGUAGE_LABELS[language]} code with the starter template.`}
        confirmLabel="Yes, reset"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          reset();
          setConfirmReset(false);
        }}
      />
      <ConfirmDialog
        open={pendingLanguage !== null}
        title="Switch language?"
        description="Your current code could not be saved and will be lost if you switch."
        confirmLabel="Switch anyway"
        onCancel={() => setPendingLanguage(null)}
        onConfirm={() => {
          if (pendingLanguage) setLanguage(pendingLanguage);
          setPendingLanguage(null);
        }}
      />
    </Box>
  );
};

export default CodeEditorPanel;
