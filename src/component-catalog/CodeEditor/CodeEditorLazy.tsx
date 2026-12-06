import { Skeleton } from '@mui/material';
import { lazy, Suspense } from 'react';

import type { CodeEditorPanelProps } from './CodeEditorPanel';

const CodeEditorPanel = lazy(() =>
  import('./CodeEditorPanel').then((module) => ({ default: module.CodeEditorPanel }))
);

export const CodeEditorLazy = (props: CodeEditorPanelProps) => (
  <Suspense fallback={<Skeleton variant="rectangular" height={480} aria-label="Loading editor" />}>
    <CodeEditorPanel {...props} />
  </Suspense>
);
