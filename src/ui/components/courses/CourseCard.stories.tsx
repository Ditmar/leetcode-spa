import CourseCard from './CourseCard';
import { storyCourses } from './courses.storyMocks';

import type { Meta, StoryObj } from '@storybook/react';

const meta: Meta<typeof CourseCard> = {
  title: 'courses/CourseCard',
  component: CourseCard,
  args: { course: storyCourses[0] },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 320 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof CourseCard>;

export const Default: Story = {};

export const SingleLesson: Story = {
  args: { course: storyCourses[2] },
};

export const WithEnrollmentDate: Story = {
  args: { footnote: 'Enrolled on Nov 2, 2026' },
};
