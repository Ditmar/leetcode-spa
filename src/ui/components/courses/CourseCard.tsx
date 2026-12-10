import { Card, CardActionArea, CardContent, Chip, Typography } from '@mui/material';

import type { Course } from '../../../services/courses/coursesService.types';

export interface CourseCardProps {
  course: Pick<Course, 'id' | 'title' | 'description' | 'numberOfLessons'>;
  /** Extra line under the lessons chip, for example the enrollment date. */
  footnote?: string;
}

export function formatLessons(count: number): string {
  return `${count} ${count === 1 ? 'lesson' : 'lessons'}`;
}

export default function CourseCard({ course, footnote }: CourseCardProps) {
  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardActionArea
        component="a"
        href={`/courses/${encodeURIComponent(course.id)}`}
        sx={{ height: '100%', alignItems: 'flex-start' }}
        data-testid="course-card"
      >
        <CardContent sx={{ display: 'grid', gap: 1.5 }}>
          <Typography variant="h6" component="h2">
            {course.title}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {course.description}
          </Typography>
          <div>
            <Chip size="small" label={formatLessons(course.numberOfLessons)} />
          </div>
          {footnote && (
            <Typography variant="caption" color="text.secondary">
              {footnote}
            </Typography>
          )}
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
