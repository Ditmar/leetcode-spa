import { Alert, Box, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { useId } from 'react';

import { ALLOWED_LANGUAGES } from '../../../services/submissions/submissionsService.constants';

import type { AttemptEditorProps } from '../../../services/tests/testAttempt.types';
import type { SupportedLanguage } from '../../../services/user/userService.types';
import type { ComponentType } from 'react';

/** Structural contract of SPA-019's controlled CodeEditor, not its local-draft panel. */
export interface SharedAttemptEditorProps {
  value: string;
  language: SupportedLanguage;
  onChange: (value: string) => void;
  ariaLabel?: string;
  describedBy?: string;
}

export function createAttemptEditor(SharedEditor: ComponentType<SharedAttemptEditorProps>) {
  return function AttemptEditor({ value, language, disabled, onChange }: AttemptEditorProps) {
    const helpId = useId();
    if (!ALLOWED_LANGUAGES.includes(language as SupportedLanguage)) {
      return (
        <Alert severity="error">
          This answer uses an unsupported language. Your code has been retained.
        </Alert>
      );
    }
    return (
      <Stack spacing={2}>
        <TextField
          select
          label="Answer language"
          value={language}
          disabled={disabled}
          onChange={(event) => {
            const next = event.target.value;
            if (!disabled && ALLOWED_LANGUAGES.includes(next as SupportedLanguage))
              onChange(value, next);
          }}
        >
          {ALLOWED_LANGUAGES.map((supported) => (
            <MenuItem key={supported} value={supported}>
              {supported}
            </MenuItem>
          ))}
        </TextField>
        <Typography id={helpId}>
          Changing language keeps your current code. Press Escape, then Tab to leave the editor.
        </Typography>
        {/* The current SPA-019 editor has no read-only prop. Inert removes native
          interaction; the callback guard also protects the session from late edits. */}
        <Box inert={disabled} data-testid="attempt-editor-boundary">
          <SharedEditor
            value={value}
            language={language as SupportedLanguage}
            ariaLabel="Programming answer"
            describedBy={helpId}
            onChange={(code) => {
              if (!disabled) onChange(code, language);
            }}
          />
        </Box>
        {disabled && <Typography role="status">Answer editing is locked.</Typography>}
      </Stack>
    );
  };
}
