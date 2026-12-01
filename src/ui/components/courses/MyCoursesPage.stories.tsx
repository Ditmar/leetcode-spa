import { storyEnrolled, storyUser, withCoursesApi } from './courses.storyMocks';
import MyCoursesPage from './MyCoursesPage';

import type { Meta, StoryObj } from '@storybook/react';

const meta: Meta<typeof MyCoursesPage> = {
  title: 'pages/courses/MyCoursesPage',
  component: MyCoursesPage,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The courses the signed-in user is enrolled in. The API calls are faked in these stories.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof MyCoursesPage>;

export const WithCourses: Story = {
  decorators: [withCoursesApi({ user: storyUser, enrolled: storyEnrolled })],
};

export const NoCourses: Story = { decorators: [withCoursesApi({ user: storyUser })] };

export const SignedOut: Story = { decorators: [withCoursesApi()] };
