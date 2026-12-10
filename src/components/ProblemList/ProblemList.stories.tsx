import { useState } from 'react';

import { ProblemList } from './ProblemList';
import { MOCK_PROBLEMS } from './ProblemList.constants';

import type { ProblemListProps } from './ProblemList.types';
import type { Problem } from '../../types';
import type { Meta, StoryObj } from '@storybook/react';
import type { JSX } from 'react/jsx-runtime';

const meta: Meta<typeof ProblemList> = {
  title: 'components/ProblemList',
  component: ProblemList,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Sidebar organism that renders a scrollable list of coding problems with status icons, difficulty labels, and acceptance rates.',
      },
    },
  },
  argTypes: {
    problems: { table: { disable: true } },
    onSelectProblem: { table: { disable: true } },
    selectedProblemId: {
      control: 'text',
      description: 'UUID of the currently selected problem',
    },
  },
};

export default meta;
type Story = StoryObj<typeof ProblemList>;

/** Keeps selection state interactive inside Storybook */
const InteractiveWrapper = (args: ProblemListProps) => {
  const [selected, setSelected] = useState(args.selectedProblemId);
  return <ProblemList {...args} selectedProblemId={selected} onSelectProblem={setSelected} />;
};

export const Default: Story = {
  args: {
    problems: MOCK_PROBLEMS,
    selectedProblemId: MOCK_PROBLEMS[0].id,
  },
  render: (args: JSX.IntrinsicAttributes & ProblemListProps) => <InteractiveWrapper {...args} />,
};

export const AllStatuses: Story = {
  args: {
    problems: [
      {
        id: '550e8400-e29b-41d4-a716-446655440101',
        slug: 'solved-problem',
        number: 1,
        title: 'Solved Problem',
        difficulty: 'easy',
        tags: ['arrays'],
        acceptanceRate: 60.0,
        status: 'solved',
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440102',
        slug: 'attempted-problem',
        number: 2,
        title: 'Attempted Problem',
        difficulty: 'medium',
        tags: ['hash-table'],
        acceptanceRate: 45.0,
        status: 'attempted',
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440103',
        slug: 'unsolved-problem',
        number: 3,
        title: 'Unsolved Problem',
        difficulty: 'hard',
        tags: ['dynamic-programming'],
        acceptanceRate: 30.0,
        status: 'unsolved',
      },
    ] satisfies Problem[],
    selectedProblemId: '',
  },
  render: (args: JSX.IntrinsicAttributes & ProblemListProps) => <InteractiveWrapper {...args} />,
  parameters: {
    docs: {
      description: {
        story:
          'Displays all three status icon states: solved (green check), attempted (amber minus), unsolved (grey circle).',
      },
    },
  },
};

export const SelectedItem: Story = {
  args: {
    problems: MOCK_PROBLEMS,
    selectedProblemId: MOCK_PROBLEMS[2].id,
  },
  render: (args: JSX.IntrinsicAttributes & ProblemListProps) => <InteractiveWrapper {...args} />,
  parameters: {
    docs: {
      description: {
        story:
          'Problem 3 is pre-selected — highlighted with a blue 3.52 px left border and a light blue background (#EFF6FF).',
      },
    },
  },
};

export const MobileDrawer: Story = {
  args: {
    problems: MOCK_PROBLEMS,
    selectedProblemId: MOCK_PROBLEMS[0].id,
  },
  render: (args: JSX.IntrinsicAttributes & ProblemListProps) => <InteractiveWrapper {...args} />,
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
    docs: {
      description: {
        story:
          'On mobile (< 768 px) the list is hidden inside a Drawer toggled by the floating Fab button.',
      },
    },
  },
};

export const EmptyList: Story = {
  args: {
    problems: [],
    selectedProblemId: '',
  },
  render: (args: JSX.IntrinsicAttributes & ProblemListProps) => <InteractiveWrapper {...args} />,
  parameters: {
    docs: {
      description: {
        story: 'Empty state — rendered when the problems array is empty.',
      },
    },
  },
};
export const Loading: Story = {
  args: {
    problems: [],
    selectedProblemId: '',
    loading: true,
  },
};

export const Error: Story = {
  args: {
    problems: [],
    selectedProblemId: '',
    error: {
      message: 'Failed to load problems',
      code: 'SERVER_ERROR',
      status: 500,
    },
    onRetry: () => {},
  },
};
