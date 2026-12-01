import CourseDetailPage from './CourseDetailPage';
import { storyCourses, storyEnrolled, storyUser, withCoursesApi } from './courses.storyMocks';

import type { Meta, StoryObj } from '@storybook/react';

const meta: Meta<typeof CourseDetailPage> = {
  title: 'pages/courses/CourseDetailPage',
  component: CourseDetailPage,
  args: { courseId: storyCourses[0].id },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Course detail with the Enroll button. A signed-out visitor who clicks Enroll sees the login dialog. The API calls are faked in these stories.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof CourseDetailPage>;

export const SignedOut: Story = { decorators: [withCoursesApi()] };

export const SignedIn: Story = { decorators: [withCoursesApi({ user: storyUser })] };

export const AlreadyEnrolled: Story = {
  decorators: [withCoursesApi({ user: storyUser, enrolled: storyEnrolled })],
};

export const EnrollConflict: Story = {
  decorators: [withCoursesApi({ user: storyUser, enrollStatus: 409 })],
};

export const NotFound: Story = {
  args: { courseId: '99999999-9999-4999-8999-999999999999' },
  decorators: [withCoursesApi()],
};
