import { AuthModalView } from './AuthModal';

import type { Meta, StoryObj } from '@storybook/react';

// authService throws plain objects, not Error instances: { message, code, status }.
const apiError = (status: number, code: string, message: string) => ({ status, code, message });

const meta = {
  title: 'app/AuthModal',
  component: AuthModalView,
  args: {
    isOpen: true,
    isAuthenticated: false,
    isLoading: false,
    signIn: async () => undefined,
    signUp: async () => undefined,
  },
  parameters: {
    layout: 'fullscreen',
    // The modal renders in a portal outside #storybook-root, so check the whole page.
    a11y: { context: 'body' },
  },
} satisfies Meta<typeof AuthModalView>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Sign in works. Use the "Sign up" button to see the sign up form and its password rule. */
export const Default: Story = {};

/** Submit any email and password: the server answers 401 and the modal shows "Invalid email or password". */
export const WrongPassword: Story = {
  args: {
    signIn: async () => {
      throw apiError(401, 'INVALID_CREDENTIALS', 'Invalid credentials');
    },
  },
};

/** Go to "Sign up" and submit a valid form: the server answers 409 and the modal shows that the account exists. */
export const EmailAlreadyTaken: Story = {
  args: {
    signUp: async () => {
      throw apiError(409, 'USER_ALREADY_EXISTS', 'User already exists');
    },
  },
};

/** Submit any email and password: the server answers 429 and the modal asks to wait. */
export const TooManyAttempts: Story = {
  args: {
    signIn: async () => {
      throw apiError(429, 'TOO_MANY_REQUESTS', 'Too many requests');
    },
  },
};
