import { CodeEditorPanel } from './CodeEditorPanel';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta: Meta<typeof CodeEditorPanel> = {
  title: 'Components/CodeEditor',
  component: CodeEditorPanel,
  args: {
    problemId: 'story-problem',
    preferences: { defaultLanguage: 'javascript', editorFontSize: 14, editorTabSize: 4 },
  },
};
export default meta;

type Story = StoryObj<typeof CodeEditorPanel>;

export const Default: Story = {};

export const PythonLargeFont: Story = {
  args: { preferences: { defaultLanguage: 'python', editorFontSize: 20, editorTabSize: 4 } },
};

export const CppTwoSpaceTabs: Story = {
  args: { preferences: { defaultLanguage: 'cpp', editorFontSize: 14, editorTabSize: 2 } },
};

export const WithRunHandler: Story = {
  args: { onRun: ({ language, code }) => window.alert(`${language}: ${code.length} characters`) },
};
