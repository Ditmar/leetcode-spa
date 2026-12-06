import { Box, Typography } from '@mui/material';

import type { ExecutionResult } from '../../../services/submissions/submissionsService.types';

export function SubmissionResult({ result }: { result: ExecutionResult }) {
  return (
    <Box role="status" aria-label="Execution result" sx={{ p: 2 }}>
      <Typography variant="h6">{result.status.replaceAll('_', ' ')}</Typography>
      {result.status === 'system_error' && (
        <p>The execution service could not finish. Please try again later.</p>
      )}
      {result.runtime !== undefined && <p>Runtime: {result.runtime} ms</p>}
      {result.testResults.map((test, index) => (
        <Box key={index} sx={{ borderTop: 1, borderColor: 'divider', py: 1 }}>
          <strong>
            Case {index + 1}: {test.passed ? 'Passed' : 'Failed'}
          </strong>
          {test.input === undefined ? (
            <p>Private test case</p>
          ) : (
            <>
              <pre>Input: {test.input}</pre>
              <pre>Expected: {test.expectedOutput}</pre>
              <pre>Actual: {test.actualOutput}</pre>
              {test.stdout && <pre>Console: {test.stdout}</pre>}
            </>
          )}
        </Box>
      ))}
    </Box>
  );
}
