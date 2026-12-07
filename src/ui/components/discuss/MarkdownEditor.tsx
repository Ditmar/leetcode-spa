import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';

import SafeMarkdown from '../common/SafeMarkdown';

import { getErrorMessage, MAX_BODY_LENGTH, MAX_TITLE_LENGTH } from './discussUtils';

import type { FormEvent } from 'react';

export interface MarkdownEditorProps {
  submitLabel: string;
  showTitle?: boolean;
  initialTitle?: string;
  initialBody?: string;
  onSubmit: (values: { title: string; body: string }) => Promise<void>;
  onCancel?: () => void;
}

export default function MarkdownEditor({
  submitLabel,
  showTitle = false,
  initialTitle = '',
  initialBody = '',
  onSubmit,
  onCancel,
}: MarkdownEditorProps) {
  const [title, setTitle] = useState(initialTitle);
  const [body, setBody] = useState(initialBody);
  const [showPreview, setShowPreview] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const isInvalid = !body.trim() || (showTitle && !title.trim());

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isInvalid || isSaving) return;

    setIsSaving(true);
    setError('');

    try {
      await onSubmit({ title: title.trim(), body });
      setTitle('');
      setBody('');
      setShowPreview(false);
    } catch (caught) {
      setError(getErrorMessage(caught, 'Could not save. Please try again.'));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      {showTitle && (
        <TextField
          fullWidth
          required
          label="Title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          slotProps={{ htmlInput: { maxLength: MAX_TITLE_LENGTH } }}
          sx={{ mb: 1.5 }}
        />
      )}

      <TextField
        fullWidth
        required
        multiline
        minRows={4}
        label="Write in Markdown"
        value={body}
        onChange={(event) => setBody(event.target.value)}
        slotProps={{ htmlInput: { maxLength: MAX_BODY_LENGTH } }}
      />

      {error && (
        <Typography role="alert" color="error" sx={{ mt: 1 }}>
          {error}
        </Typography>
      )}

      {showPreview && (
        <Paper variant="outlined" sx={{ mt: 1.5, p: 2 }} data-testid="markdown-preview">
          <Typography variant="overline" color="text.secondary">
            Preview
          </Typography>
          <SafeMarkdown content={body} />
        </Paper>
      )}

      <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
        <Button type="button" onClick={() => setShowPreview((value) => !value)}>
          {showPreview ? 'Hide preview' : 'Preview'}
        </Button>
        {onCancel && (
          <Button type="button" color="inherit" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="contained" disabled={isInvalid || isSaving}>
          {isSaving ? 'Saving…' : submitLabel}
        </Button>
      </Stack>
    </Box>
  );
}
