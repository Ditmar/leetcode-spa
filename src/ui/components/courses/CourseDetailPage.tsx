import { Alert, Box, Button, Chip, CircularProgress, Container, Typography } from '@mui/material';
import { useCallback, useEffect, useState } from 'react';

import AuthModal from '../../../app/components/AuthModal/AuthModal';
import AppProvider from '../../../context/AppConfigContext';
import { useAuth } from '../../../services/auth/useAuth';
import {
  enrollInCourse,
  getCourseById,
  getCourseErrorKind,
  getMyCourses,
} from '../../../services/courses/coursesService';
import ClientOnlyMuiProvider from '../../../style-library/ClientOnlyMuiProvider';

import { formatLessons } from './CourseCard';

import type { Course } from '../../../services/courses/coursesService.types';

export interface CourseDetailPageProps {
  courseId: string;
}

interface Notice {
  severity: 'success' | 'info' | 'warning' | 'error';
  text: string;
}

/** The page body. It needs an `AuthProvider` above it (see `CourseDetailPage`). */
export function CourseDetailContent({ courseId }: CourseDetailPageProps) {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<'not-found' | 'unknown' | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  // The login dialog is open, and the user asked to enroll before signing in.
  const [authAttempt, setAuthAttempt] = useState(0);
  const [showAuth, setShowAuth] = useState(false);
  const [pendingEnroll, setPendingEnroll] = useState(false);

  useEffect(() => {
    let ignore = false;
    setIsLoading(true);
    setLoadError(null);

    getCourseById(courseId)
      .then((result) => {
        if (!ignore) setCourse(result);
      })
      .catch((err: unknown) => {
        if (ignore) return;
        setCourse(null);
        setLoadError(getCourseErrorKind(err) === 'not-found' ? 'not-found' : 'unknown');
      })
      .finally(() => {
        if (!ignore) setIsLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [courseId, reloadKey]);

  // Know up front whether this user is already in the course, so the button says so.
  useEffect(() => {
    if (!user) {
      setIsEnrolled(false);
      return undefined;
    }

    let ignore = false;
    getMyCourses()
      .then((mine) => {
        // Only ever turn it on: this list may have been read before a pending enrollment
        // finished, and must not turn its result back off.
        if (!ignore && mine.some((item) => item.id === courseId)) setIsEnrolled(true);
      })
      .catch(() => {
        // Not fatal: the enroll call answers 409 if the user is already enrolled.
      });

    return () => {
      ignore = true;
    };
  }, [user, courseId]);

  const askToSignIn = useCallback(() => {
    setPendingEnroll(true);
    setAuthAttempt((attempt) => attempt + 1);
    setShowAuth(true);
  }, []);

  const enroll = useCallback(async () => {
    setIsEnrolling(true);
    setNotice(null);

    try {
      await enrollInCourse(courseId);
      setIsEnrolled(true);
      setNotice({ severity: 'success', text: 'You are enrolled in this course.' });
    } catch (err) {
      const kind = getCourseErrorKind(err);

      if (kind === 'already-enrolled') {
        setIsEnrolled(true);
        setNotice({ severity: 'info', text: 'You are already enrolled in this course.' });
      } else if (kind === 'not-found') {
        setNotice({
          severity: 'error',
          text: 'This course does not exist or is no longer available.',
        });
      } else if (kind === 'unauthenticated') {
        setNotice({ severity: 'warning', text: 'Your session ended. Sign in to enroll.' });
        askToSignIn();
      } else {
        setNotice({ severity: 'error', text: 'We could not enroll you. Please try again.' });
      }
    } finally {
      setIsEnrolling(false);
    }
  }, [courseId, askToSignIn]);

  // Finish the enrollment the user started before signing in.
  useEffect(() => {
    if (pendingEnroll && user) {
      setPendingEnroll(false);
      setShowAuth(false);
      void enroll();
    }
  }, [pendingEnroll, user, enroll]);

  const handleEnrollClick = () => {
    if (!user) {
      askToSignIn();
      return;
    }
    void enroll();
  };

  const handleAuthClose = () => {
    setShowAuth(false);
    setPendingEnroll(false);
  };

  return (
    <Container component="main" maxWidth="md" sx={{ py: 4, display: 'grid', gap: 3 }}>
      <Box>
        <Button component="a" href="/courses" size="small">
          Back to courses
        </Button>
      </Box>

      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress aria-label="Loading course" />
        </Box>
      )}

      {!isLoading && loadError === 'not-found' && (
        <Alert severity="error">This course does not exist or is no longer available.</Alert>
      )}

      {!isLoading && loadError === 'unknown' && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => setReloadKey((key) => key + 1)}>
              Try again
            </Button>
          }
        >
          We could not load this course.
        </Alert>
      )}

      {!isLoading && course && (
        <Box component="article" sx={{ display: 'grid', gap: 2 }}>
          <Typography variant="h4" component="h1">
            {course.title}
          </Typography>
          <div>
            <Chip label={formatLessons(course.numberOfLessons)} />
          </div>
          <Typography sx={{ whiteSpace: 'pre-line' }}>{course.description}</Typography>

          {notice && (
            <Alert severity={notice.severity} role="status">
              {notice.text}
            </Alert>
          )}

          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              onClick={handleEnrollClick}
              disabled={isEnrolled || isEnrolling || isAuthLoading}
            >
              {isEnrolled ? 'Enrolled' : isEnrolling ? 'Enrolling...' : 'Enroll'}
            </Button>
            {isEnrolled && (
              <Button component="a" href="/courses/mine" variant="outlined">
                Go to my courses
              </Button>
            )}
          </Box>
        </Box>
      )}

      {showAuth && !user && <AuthModal key={authAttempt} isOpen onClose={handleAuthClose} />}
    </Container>
  );
}

export default function CourseDetailPage({ courseId }: CourseDetailPageProps) {
  return (
    <ClientOnlyMuiProvider>
      <AppProvider>
        <CourseDetailContent courseId={courseId} />
      </AppProvider>
    </ClientOnlyMuiProvider>
  );
}
