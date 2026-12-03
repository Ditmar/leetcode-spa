import { AuthContext } from '../../../services/auth/authContext';

import AuthModal from './AuthModal';

import type { AuthContextValue } from '../../../services/auth/authContext';
import type { Decorator, Meta, StoryObj } from '@storybook/react';

// authService throws plain objects, not Error instances: { message, code, status }.
const apiError = (status: number, code: string, message: string) => ({ status, code, message });

const withAuth = (overrides: Partial<AuthContextValue>): Decorator => {
  const value: AuthContextValue = {
    user: null,
    isAuthenticated: false,
    isLoading: false,
    hydrationError: null,
    signIn: async () => undefined,
    signUp: async () => undefined,
    signOut: async () => undefined,
    ...overrides,
  };

  return (Story) => (
    <AuthContext.Provider value={value}>
      <Story />
    </AuthContext.Provider>
  );
};

const meta = {
  title: 'app/AuthModal',
  component: AuthModal,
  args: { isOpen: true },
  parameters: {
    layout: 'fullscreen',
    // The modal renders in a portal outside #storybook-root, so check the whole page.
    a11y: { context: 'body' },
  },
} satisfies Meta<typeof AuthModal>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Sign in works. Use the "Sign up" button to see the sign up form and its password rule. */
export const Default: Story = {
  decorators: [withAuth({})],
};

/** Submit any email and password: the server answers 401 and the modal shows "Invalid email or password". */
export const WrongPassword: Story = {
  decorators: [
    withAuth({
      signIn: async () => {
        throw apiError(401, 'INVALID_CREDENTIALS', 'Invalid credentials');
      },
    }),
  ],
};

/** Go to "Sign up" and submit a valid form: the server answers 409 and the modal shows that the account exists. */
export const EmailAlreadyTaken: Story = {
  decorators: [
    withAuth({
      signUp: async () => {
        throw apiError(409, 'USER_ALREADY_EXISTS', 'User already exists');
      },
    }),
  ],
};

/** Submit any email and password: the server answers 429 and the modal asks to wait. */
export const TooManyAttempts: Story = {
  decorators: [
    withAuth({
      signIn: async () => {
        throw apiError(429, 'TOO_MANY_REQUESTS', 'Too many requests');
      },
    }),
  ],
};
