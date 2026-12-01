import { withCoursesApi } from './courses.storyMocks';
import CoursesPage from './CoursesPage';

import type { Meta, StoryObj } from '@storybook/react';

const meta: Meta<typeof CoursesPage> = {
  title: 'pages/courses/CoursesPage',
  component: CoursesPage,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Course list with search, sort and pagination. The API calls are faked in these stories; the navigation bar comes from AppLayout.astro.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof CoursesPage>;

export const Default: Story = { decorators: [withCoursesApi()] };

export const Empty: Story = { decorators: [withCoursesApi({ courses: [] })] };

export const LoadError: Story = { decorators: [withCoursesApi({ failList: true })] };

export const MobileViewport: Story = {
  decorators: [withCoursesApi()],
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};
