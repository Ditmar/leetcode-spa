import { Alert, Box, Button, CircularProgress, Container, Typography } from '@mui/material';
import { useEffect, useState } from 'react';

import AuthModal from '../../../app/components/AuthModal/AuthModal';
import AppProvider from '../../../context/AppConfigContext';
import { isApiError } from '../../../services/api/apiClient';
import { useAuth } from '../../../services/auth/useAuth';
import { getMyCourses } from '../../../services/courses/coursesService';
import ClientOnlyMuiProvider from '../../../style-library/ClientOnlyMuiProvider';

import CourseCard from './CourseCard';

import type { EnrolledCourse } from '../../../services/courses/coursesService.types';

function formatEnrolledAt(value: string | null): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return `Enrolled on ${date.toLocaleDateString('en-US', { dateStyle: 'medium' })}`;
}

/** The page body. It needs an `AuthProvider` above it (see `MyCoursesPage`). */
export function MyCoursesContent() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [courses, setCourses] = useState<EnrolledCourse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [authAttempt, setAuthAttempt] = useState(0);
  const [showAuth, setShowAuth] = useState(false);
  const userId = user?.id;

  useEffect(() => {
    if (!userId) {
      setCourses([]);
      return undefined;
    }

    let ignore = false;
    setIsLoading(true);
    setError(null);

    getMyCourses()
      .then((result) => {
        if (!ignore) setCourses(result);
      })
      .catch((err: unknown) => {
        if (!ignore) {
          setError(isApiError(err) ? err.message : 'We could not load your courses.');
        }
      })
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [userId, reloadKey]);

  const openSignIn = () => {
    setAuthAttempt((attempt) => attempt + 1);
    setShowAuth(true);
  };

  return (
    <Container component="main" maxWidth="lg" sx={{ py: 4, display: 'grid', gap: 3 }}>
      <Box>
        <Typography variant="h4" component="h1">
          My courses
        </Typography>
        <Typography color="text.secondary">The courses you are enrolled in.</Typography>
      </Box>

      {(isAuthLoading || isLoading) && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress aria-label="Loading your courses" />
        </Box>
      )}

      {!isAuthLoading && !user && (
        <Alert
          severity="info"
          action={
            <Button color="inherit" size="small" onClick={openSignIn}>
              Sign in
            </Button>
          }
        >
          Sign in to see the courses you are enrolled in.
        </Alert>
      )}

      {!isAuthLoading && user && !isLoading && error && (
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

      {!isAuthLoading && user && !isLoading && !error && courses.length === 0 && (
        <Typography color="text.secondary">
          You are not enrolled in any course yet. <a href="/courses">Browse the courses</a>.
        </Typography>
      )}

      {!isAuthLoading && user && !isLoading && !error && courses.length > 0 && (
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
              <CourseCard course={course} footnote={formatEnrolledAt(course.enrolledAt)} />
            </li>
          ))}
        </Box>
      )}

      {showAuth && !user && (
        <AuthModal key={authAttempt} isOpen onClose={() => setShowAuth(false)} />
      )}
    </Container>
  );
}

export default function MyCoursesPage() {
  return (
    <ClientOnlyMuiProvider>
      <AppProvider>
        <MyCoursesContent />
      </AppProvider>
    </ClientOnlyMuiProvider>
  );
}
