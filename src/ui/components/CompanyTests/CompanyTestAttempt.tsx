import { lazy, Suspense, useMemo } from 'react';

import { createApi033AttemptTransport } from '../../../services/tests/api033AttemptTransport';
import ClientOnlyMuiProvider from '../../../style-library/ClientOnlyMuiProvider';

import { createAttemptEditor } from './createAttemptEditor';
import TestAttempt from './TestAttempt';

import type { AttemptEditorProps } from '../../../services/tests/testAttempt.types';

const SharedEditor = lazy(() =>
  import('../../../component-catalog/CodeEditor/CodeEditor').then((module) => ({
    default: module.CodeEditor,
  }))
);
const ControlledEditor = createAttemptEditor(SharedEditor);
const AttemptEditor = (props: AttemptEditorProps) => (
  <Suspense fallback={<p role="status">Loading programming editor…</p>}>
    <ControlledEditor {...props} />
  </Suspense>
);

export default function CompanyTestAttempt({
  testId,
  sessionId,
}: {
  testId: string;
  sessionId?: string;
}) {
  const transport = useMemo(
    () => createApi033AttemptTransport(testId, sessionId),
    [testId, sessionId]
  );
  return (
    <ClientOnlyMuiProvider>
      <TestAttempt transport={transport} Editor={AttemptEditor} />
    </ClientOnlyMuiProvider>
  );
}
