import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';

import type {
  ExecutionResult,
  SubmissionProgressStatus,
} from '../../../services/submissions/submissionsService.types';

export type SubmissionAction = 'run' | 'submit';

export type DisplayExecutionResult = Omit<ExecutionResult, 'status'> & {
  status: string;
};

interface SubmissionResultsPanelProps {
  action: SubmissionAction | null;
  elapsedSeconds: number;
  error?: { message: string; severity: 'error' | 'info' } | null;
  isRunning: boolean;
  onCancel: () => void;
  onRetry?: () => void;
  progressStatus?: SubmissionProgressStatus | null;
  result: DisplayExecutionResult | null;
}

const STATUS_LABELS: Record<string, string> = {
  accepted: 'Accepted',
  wrong_answer: 'Wrong Answer',
  time_limit_exceeded: 'Time Limit Exceeded',
  runtime_error: 'Runtime Error',
  compile_error: 'Compile Error',
  pending: 'In queue',
  running: 'Running',
  system_error: 'System Error',
};

function getStatusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status.replaceAll('_', ' ');
}

function getStatusColor(status: string): 'default' | 'success' | 'warning' | 'error' | 'info' {
  switch (status) {
    case 'accepted':
      return 'success';
    case 'wrong_answer':
    case 'time_limit_exceeded':
      return 'warning';
    case 'runtime_error':
    case 'compile_error':
    case 'system_error':
      return 'error';
    case 'pending':
    case 'running':
      return 'info';
    default:
      return 'default';
  }
}

function CodeOutput({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="subtitle2" gutterBottom>
        {label}
      </Typography>
      <Paper
        component="pre"
        variant="outlined"
        sx={{
          m: 0,
          p: 1.5,
          maxHeight: 180,
          overflow: 'auto',
          whiteSpace: 'pre-wrap',
          overflowWrap: 'anywhere',
          fontFamily: 'monospace',
        }}
      >
        {value}
      </Paper>
    </Box>
  );
}

export default function SubmissionResultsPanel({
  action,
  elapsedSeconds,
  error,
  isRunning,
  onCancel,
  onRetry,
  progressStatus,
  result,
}: SubmissionResultsPanelProps) {
  const [selectedTest, setSelectedTest] = useState(0);
  const isSystemError = result?.status === 'system_error';
  const selectedResult = result?.testResults[selectedTest];

  useEffect(() => {
    setSelectedTest(0);
  }, [action, result]);

  return (
    <Box
      component="section"
      aria-label="Execution results"
      sx={{ p: 2, borderTop: 1, borderColor: 'divider', maxHeight: 360, overflowY: 'auto' }}
    >
      <Typography variant="h6" component="h2" gutterBottom>
        Results
      </Typography>

      <Box aria-live="polite" aria-atomic="true">
        {isRunning && (
          <Alert
            severity="info"
            action={
              <Button color="inherit" size="small" onClick={onCancel}>
                Cancel
              </Button>
            }
            sx={{ mb: 2 }}
          >
            {progressStatus === 'pending'
              ? 'In queue'
              : progressStatus === 'running'
                ? 'Running'
                : 'Executing your code'}
            … {elapsedSeconds}s elapsed.
          </Alert>
        )}

        {error && (
          <Alert severity={error.severity} sx={{ mb: 2 }}>
            {error.message}
          </Alert>
        )}

        {result && (
          <Box>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 1,
                mb: 2,
              }}
            >
              <Chip
                label={getStatusLabel(result.status)}
                color={getStatusColor(result.status)}
                data-testid="execution-status"
              />
              {result.runtime !== undefined && (
                <Typography variant="body2">Runtime: {result.runtime} ms</Typography>
              )}
              {result.memory !== undefined && (
                <Typography variant="body2">Memory: {result.memory}</Typography>
              )}
            </Box>

            {isSystemError && (
              <Alert
                severity="error"
                action={
                  onRetry && (
                    <Button color="inherit" size="small" onClick={onRetry}>
                      Retry
                    </Button>
                  )
                }
                sx={{ mb: 2 }}
              >
                We could not run your code. Try again.
              </Alert>
            )}

            {result.testResults.length > 0 &&
              (action === 'submit' ? (
                <Box component="ul" aria-label="Submission test outcomes" sx={{ pl: 3 }}>
                  {result.testResults.map((test, index) => (
                    <li key={index}>
                      <Typography component="span" variant="body2">
                        Test {index + 1}: {test.passed ? 'Passed' : 'Failed'}
                      </Typography>
                    </li>
                  ))}
                </Box>
              ) : (
                <Box>
                  <Tabs
                    value={Math.min(selectedTest, result.testResults.length - 1)}
                    onChange={(_event, value: number) => setSelectedTest(value)}
                    aria-label="Example test results"
                    variant="scrollable"
                    scrollButtons="auto"
                  >
                    {result.testResults.map((test, index) => (
                      <Tab
                        key={index}
                        label={`Example ${index + 1}: ${test.passed ? 'Passed' : 'Failed'}`}
                        value={index}
                        id={`example-tab-${index}`}
                        aria-controls={`example-panel-${index}`}
                      />
                    ))}
                  </Tabs>
                  {selectedResult && (
                    <Box
                      role="tabpanel"
                      id={`example-panel-${selectedTest}`}
                      aria-labelledby={`example-tab-${selectedTest}`}
                      sx={{ pt: 2 }}
                    >
                      <CodeOutput label="Input" value={selectedResult.input} />
                      <CodeOutput label="Expected output" value={selectedResult.expectedOutput} />
                      <CodeOutput label="Actual output" value={selectedResult.actualOutput} />
                    </Box>
                  )}
                </Box>
              ))}

            {action === 'run' && result.testResults.length === 0 && result.stdout && (
              <CodeOutput label="Output" value={result.stdout} />
            )}

            {result.status === 'compile_error' && result.stderr && (
              <CodeOutput label="Compile error" value={result.stderr} />
            )}
            {result.status !== 'compile_error' && result.stderr && (
              <CodeOutput label="stderr" value={result.stderr} />
            )}
          </Box>
        )}

        {!isRunning && !error && !result && (
          <Typography color="text.secondary">
            Run or submit your code to see the results.
          </Typography>
        )}
      </Box>
    </Box>
  );
}
