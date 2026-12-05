import { useMemo } from 'react';

import { createApi033AttemptTransport } from '../../../services/tests/api033AttemptTransport';
import ClientOnlyMuiProvider from '../../../style-library/ClientOnlyMuiProvider';

import TestAttempt from './TestAttempt';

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
      <TestAttempt transport={transport} />
    </ClientOnlyMuiProvider>
  );
}
