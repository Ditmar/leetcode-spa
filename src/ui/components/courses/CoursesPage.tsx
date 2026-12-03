import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  MenuItem,
  Pagination,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';

import { isApiError } from '../../../services/api/apiClient';
import { DEFAULT_COURSES_PAGE_SIZE, getCourses } from '../../../services/courses/coursesService';
import ClientOnlyMuiProvider from '../../../style-library/ClientOnlyMuiProvider';

import CourseCard from './CourseCard';

import type {
  CourseOrderBy,
  CoursesPage as CoursesPageData,
} from '../../../services/courses/coursesService.types';
import type { FormEvent } from 'react';

const SORT_OPTIONS: { value: CourseOrderBy; label: string }[] = [
  { value: 'createdAt', label: 'Newest' },
  { value: 'title', label: 'Title (A-Z)' },
  { value: 'numberOfLessons', label: 'Number of lessons' },
];

export default function CoursesPage() {
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [orderBy, setOrderBy] = useState<CourseOrderBy>('createdAt');
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [data, setData] = useState<CoursesPageData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    setIsLoading(true);
    setError(null);

    getCourses({ page, pageSize: DEFAULT_COURSES_PAGE_SIZE, search, orderBy })
      .then((result) => {
        if (!ignore) setData(result);
      })
      .catch((err: unknown) => {
        if (ignore) return;
        setData(null);
        setError(isApiError(err) ? err.message : 'We could not load the courses.');
      })
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [page, search, orderBy, reloadKey]);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const courses = data?.items ?? [];
  const totalPages = data?.pagination.totalPages ?? 1;

  return (
    <ClientOnlyMuiProvider>
      <Container component="main" maxWidth="lg" sx={{ py: 4, display: 'grid', gap: 3 }}>
        <Box>
          <Typography variant="h4" component="h1">
            Courses
          </Typography>
          <Typography color="text.secondary">
            Pick a course and enroll to follow it from your account.
          </Typography>
        </Box>

        <Box
          component="form"
          onSubmit={handleSearch}
          role="search"
          sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}
        >
          <TextField
            size="small"
            label="Search courses"
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            sx={{ flex: '1 1 240px' }}
          />
          <Button type="submit" variant="contained">
            Search
          </Button>
          <TextField
            select
            size="small"
            label="Sort by"
            value={orderBy}
            onChange={(event) => {
              setPage(1);
              setOrderBy(event.target.value as CourseOrderBy);
            }}
            sx={{ minWidth: 200 }}
          >
            {SORT_OPTIONS.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        </Box>

        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress aria-label="Loading courses" />
          </Box>
        )}

        {!isLoading && error && (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={() => setReloadKey((key) => key + 1)}>
                Try again
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        {!isLoading && !error && courses.length === 0 && (
          <Typography color="text.secondary">
            {search ? `No courses match "${search}".` : 'There are no courses yet.'}
          </Typography>
        )}

        {!isLoading && !error && courses.length > 0 && (
          <Box
            component="ul"
            sx={{
              listStyle: 'none',
              p: 0,
              m: 0,
              display: 'grid',
              gap: 2,
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            }}
          >
            {courses.map((course) => (
              <li key={course.id}>
                <CourseCard course={course} />
              </li>
            ))}
          </Box>
        )}

        {!isLoading && !error && totalPages > 1 && (
          <Pagination
            count={totalPages}
            page={page}
            onChange={(_event, value) => setPage(value)}
            sx={{ justifySelf: 'center' }}
          />
        )}
      </Container>
    </ClientOnlyMuiProvider>
  );
}
