import CheckIcon from '@mui/icons-material/Check';
import CodeIcon from '@mui/icons-material/Code';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useEffect, useRef, useState } from 'react';

import { formatLanguageLabel } from './submissionFormatters';

export interface ReadOnlyCodeViewerProps {
  code: string;
  language: string;
  maxHeight?: number | string;
}

export default function ReadOnlyCodeViewer({
  code,
  language,
  maxHeight = 420,
}: ReadOnlyCodeViewerProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const lines = code ? code.split('\n') : [''];
  const lineCountLabel = lines.length === 1 ? '1 line' : `${lines.length} lines`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(code);
      setCopied(true);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
  };

  return (
    <Box
      sx={{
        border: 1,
        borderColor: 'var(--border)',
        borderRadius: 2,
        overflow: 'hidden',
        bgcolor: 'var(--card)',
      }}
      data-testid="readonly-code-editor"
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1,
          px: 2,
          py: 1,
          bgcolor: 'var(--muted)',
          borderBottom: 1,
          borderColor: 'var(--border)',
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <CodeIcon fontSize="small" sx={{ color: 'text.secondary' }} />
          <Chip
            label={formatLanguageLabel(language)}
            size="small"
            variant="outlined"
            sx={{ height: 24, fontWeight: 600 }}
          />
          <Chip
            label="Read-only"
            size="small"
            sx={{ height: 22, fontSize: '0.7rem', fontWeight: 500 }}
          />
          <Typography variant="caption" color="text.secondary">
            {lineCountLabel}
          </Typography>
        </Stack>

        <Button
          size="small"
          variant="text"
          color="inherit"
          startIcon={copied ? <CheckIcon fontSize="small" /> : <ContentCopyIcon fontSize="small" />}
          onClick={handleCopy}
          data-testid="copy-submission-code"
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          {copied ? 'Copied' : 'Copy code'}
        </Button>
      </Box>

      <Box
        role="textbox"
        aria-readonly="true"
        aria-multiline="true"
        aria-label={`Submitted ${formatLanguageLabel(language)} code (read-only)`}
        tabIndex={0}
        sx={{
          maxHeight,
          overflow: 'auto',
          bgcolor: 'var(--background)',
          fontFamily:
            '"Fira Code", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
          fontSize: '0.84rem',
          lineHeight: 1.6,
          color: 'var(--foreground)',
          '&:focus-visible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: -2,
          },
        }}
      >
        <Box
          component="pre"
          sx={{
            m: 0,
            py: 1.5,
            minWidth: 'fit-content',
            fontFamily: 'inherit',
          }}
        >
          <Box component="code" sx={{ display: 'block', fontFamily: 'inherit' }}>
            {lines.map((line, index) => (
              <Box
                key={index}
                sx={{
                  display: 'flex',
                  px: 1.5,
                  '&:hover': {
                    bgcolor: 'action.hover',
                  },
                }}
              >
                <Box
                  component="span"
                  aria-hidden="true"
                  sx={{
                    width: 40,
                    flexShrink: 0,
                    pr: 2,
                    textAlign: 'right',
                    userSelect: 'none',
                    color: 'text.disabled',
                  }}
                >
                  {index + 1}
                </Box>
                <Box
                  component="span"
                  sx={{
                    flex: 1,
                    whiteSpace: 'pre',
                  }}
                >
                  {line || ' '}
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
