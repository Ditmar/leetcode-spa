import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';

import { testsService } from '../../../services/tests/testsService';
import ClientOnlyMuiProvider from '../../../style-library/ClientOnlyMuiProvider';

import type { CompanyTest, TestFilters } from '../../../services/tests/testsService';
import type { FormEvent } from 'react';

function CompanyTestsContent() {
  const [filters, setFilters] = useState<TestFilters>({ page: 1 });
  const [items, setItems] = useState<CompanyTest[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [companies, setCompanies] = useState<Record<string, string>>({});
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    void testsService
      .list(filters, { signal: controller.signal })
      .then((result) => {
        if (controller.signal.aborted) return;
        setItems(result.data);
        setTotalPages(result.pagination.totalPages);
        setCompanies((previous) => {
          const known = { ...previous };
          for (const test of result.data) {
            if (test.company?.id) known[test.company.id] = test.company.name;
          }
          return known;
        });
      })
      .catch(() => {
        if (!controller.signal.aborted) setError('Unable to load tests. Please try again.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [filters, retry]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const selected = String(data.get('difficulty') ?? '');
    const companyId = String(data.get('companyId') ?? '');
    setFilters({
      search: String(data.get('search') ?? '').trim(),
      ...(companyId ? { companyId } : {}),
      ...(selected === 'EASY' || selected === 'MEDIUM' || selected === 'HARD'
        ? { difficulty: selected }
        : {}),
      page: 1,
    });
  }

  return (
    <Box sx={{ maxWidth: 960, mx: 'auto', p: 3 }}>
      <Typography variant="h3" component="h1" gutterBottom>
        Company tests
      </Typography>
      <Typography sx={{ mb: 3 }}>
        Explore timed tests and find one that matches your level.
      </Typography>
      <Stack
        component="form"
        onSubmit={search}
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <TextField name="search" label="Search tests" inputProps={{ maxLength: 200 }} />
        <TextField
          select
          name="companyId"
          label="Company"
          defaultValue=""
          sx={{ minWidth: 180 }}
          helperText="Companies from tests you have loaded"
        >
          <MenuItem value="">All companies</MenuItem>
          {Object.entries(companies)
            .sort((a, b) => a[1].localeCompare(b[1]))
            .map(([id, name]) => (
              <MenuItem key={id} value={id}>
                {name}
              </MenuItem>
            ))}
        </TextField>
        <TextField
          select
          name="difficulty"
          label="Difficulty"
          defaultValue=""
          sx={{ minWidth: 160 }}
        >
          <MenuItem value="">All levels</MenuItem>
          <MenuItem value="EASY">Easy</MenuItem>
          <MenuItem value="MEDIUM">Medium</MenuItem>
          <MenuItem value="HARD">Hard</MenuItem>
        </TextField>
        <Button type="submit" variant="contained">
          Search
        </Button>
      </Stack>
      {loading ? (
        <Box role="status" aria-label="Loading tests">
          <CircularProgress />
        </Box>
      ) : error ? (
        <Alert
          severity="error"
          action={<Button onClick={() => setRetry((value) => value + 1)}>Retry</Button>}
        >
          {error}
        </Alert>
      ) : (
        <>
          {items.length === 0 && (
            <Typography role="status">No tests match your filters.</Typography>
          )}
          <Stack spacing={2}>
            {items.map((test) => (
              <Card key={test.id}>
                <CardContent>
                  <Typography variant="h5" component="h2">
                    <a href={`/tests/${test.id}`}>{test.name}</a>
                  </Typography>
                  <Typography>
                    {test.company?.name || 'Independent test'} · {test.difficulty} · {test.duration}{' '}
                    minutes · {test.totalQuestions} questions
                  </Typography>
                  <Typography sx={{ mt: 1, whiteSpace: 'pre-wrap' }}>{test.description}</Typography>
                </CardContent>
              </Card>
            ))}
          </Stack>
          {totalPages > 0 && (
            <Stack direction="row" spacing={2} alignItems="center" sx={{ mt: 3 }}>
              <Button
                disabled={(filters.page ?? 1) <= 1}
                onClick={() =>
                  setFilters((previous) => ({ ...previous, page: (previous.page ?? 1) - 1 }))
                }
              >
                Previous
              </Button>
              <Typography>
                Page {filters.page ?? 1} of {totalPages}
              </Typography>
              <Button
                disabled={(filters.page ?? 1) >= totalPages}
                onClick={() =>
                  setFilters((previous) => ({ ...previous, page: (previous.page ?? 1) + 1 }))
                }
              >
                Next
              </Button>
            </Stack>
          )}
        </>
      )}
    </Box>
  );
}

export default function CompanyTests() {
  return (
    <ClientOnlyMuiProvider>
      <CompanyTestsContent />
    </ClientOnlyMuiProvider>
  );
}
