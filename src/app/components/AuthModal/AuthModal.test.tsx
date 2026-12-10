import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useAuth } from '../../../services/auth/useAuth';

import AuthModal from './AuthModal';
import { AUTH_ERROR_MESSAGES } from './AuthModal.errors';

vi.mock('../../../services/auth/useAuth', () => ({ useAuth: vi.fn() }));

const navigateTo = vi.fn();
vi.mock('../../../services/auth/authRedirect', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../services/auth/authRedirect')>()),
  navigateTo: (path: string) => navigateTo(path),
}));

const signIn = vi.fn();
const signUp = vi.fn();

// authService throws plain objects (not Error instances): { message, code, status }.
const apiError = (status: number, code: string, message: string) => ({ status, code, message });

function renderModal(isOpen = true) {
  return render(<AuthModal isOpen={isOpen} />);
}

const emailInput = () => screen.getByLabelText(/^email/i);
const passwordInput = () => screen.getByLabelText(/^password/i);
const usernameInput = () => screen.getByLabelText(/^username/i);
// The mode tab and the submit button have the same name ("Sign in" / "Sign up").
const submitButton = () => {
  const button = screen
    .getAllByRole('button')
    .find((item) => item.getAttribute('type') === 'submit');
  if (!button) throw new Error('Submit button not found');
  return button;
};

async function fillSignIn(user: ReturnType<typeof userEvent.setup>, email: string, pass: string) {
  await user.type(emailInput(), email);
  await user.type(passwordInput(), pass);
}

describe('AuthModal (SPA-005)', () => {
  beforeEach(() => {
    vi.mocked(useAuth).mockReturnValue({
      signIn,
      signUp,
      signOut: vi.fn(),
      user: null,
      isAuthenticated: false,
      isLoading: false,
      hydrationError: null,
    });
    window.history.replaceState({}, '', '/?authRequired=1');
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('errors from the server', () => {
    it('shows "Invalid email or password" when the password is wrong (401)', async () => {
      const user = userEvent.setup();
      signIn.mockRejectedValue(apiError(401, 'INVALID_CREDENTIALS', 'Invalid credentials'));
      renderModal();

      await fillSignIn(user, 'ana@mail.com', 'wrong-password');
      await user.click(submitButton());

      const alert = await screen.findByRole('alert');
      expect(alert).toHaveTextContent(AUTH_ERROR_MESSAGES.invalidCredentials);
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      // The cursor goes to the field to fix.
      await waitFor(() => expect(passwordInput()).toHaveFocus());
    });

    it('shows that the account exists when the email is taken (409)', async () => {
      const user = userEvent.setup();
      signUp.mockRejectedValue(apiError(409, 'USER_ALREADY_EXISTS', 'User already exists'));
      renderModal();

      await user.click(screen.getByRole('button', { name: 'Sign up', pressed: false }));
      await user.type(usernameInput(), 'ana');
      await user.type(emailInput(), 'ana@mail.com');
      await user.type(passwordInput(), 'long-enough-1');
      await user.click(submitButton());

      expect(await screen.findByRole('alert')).toHaveTextContent(AUTH_ERROR_MESSAGES.accountExists);
      await waitFor(() => expect(emailInput()).toHaveFocus());
    });

    it('shows a friendly text for too many tries (429)', async () => {
      const user = userEvent.setup();
      signIn.mockRejectedValue(apiError(429, 'TOO_MANY_REQUESTS', 'rate limited'));
      renderModal();

      await fillSignIn(user, 'ana@mail.com', 'secret1');
      await user.keyboard('{Enter}');

      expect(await screen.findByRole('alert')).toHaveTextContent(
        AUTH_ERROR_MESSAGES.tooManyAttempts
      );
    });

    it('shows the message the server sent for other API errors', async () => {
      const user = userEvent.setup();
      signIn.mockRejectedValue(apiError(400, 'VALIDATION_ERROR', 'Email domain is not allowed'));
      renderModal();

      await fillSignIn(user, 'ana@mail.com', 'secret1');
      await user.keyboard('{Enter}');

      expect(await screen.findByRole('alert')).toHaveTextContent('Email domain is not allowed');
    });

    it('falls back to a generic text when the error has no message', async () => {
      const user = userEvent.setup();
      signIn.mockRejectedValue('boom');
      renderModal();

      await fillSignIn(user, 'ana@mail.com', 'secret1');
      await user.keyboard('{Enter}');

      expect(await screen.findByRole('alert')).toHaveTextContent(AUTH_ERROR_MESSAGES.fallback);
    });

    it('clears the error when the person switches between sign in and sign up', async () => {
      const user = userEvent.setup();
      signIn.mockRejectedValue(apiError(401, 'INVALID_CREDENTIALS', 'Invalid credentials'));
      renderModal();

      await fillSignIn(user, 'ana@mail.com', 'secret1');
      await user.keyboard('{Enter}');
      await screen.findByRole('alert');

      await user.click(screen.getByRole('button', { name: 'Sign up', pressed: false }));

      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('clears the server error when the person edits a field', async () => {
      const user = userEvent.setup();
      signIn.mockRejectedValue(apiError(401, 'INVALID_CREDENTIALS', 'Invalid credentials'));
      renderModal();

      await fillSignIn(user, 'ana@mail.com', 'wrong-password');
      await user.click(submitButton());
      await screen.findByRole('alert');

      await user.type(passwordInput(), 'x');

      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('does not show the old server error next to field errors', async () => {
      const user = userEvent.setup();
      signIn.mockRejectedValue(apiError(401, 'INVALID_CREDENTIALS', 'Invalid credentials'));
      renderModal();

      await fillSignIn(user, 'ana@mail.com', 'wrong-password');
      await user.click(submitButton());
      await screen.findByRole('alert');

      await user.clear(emailInput());
      await user.clear(passwordInput());
      await user.click(submitButton());

      expect(await screen.findByText('Email is required')).toBeInTheDocument();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      expect(signIn).toHaveBeenCalledTimes(1);
    });
  });

  describe('success', () => {
    it('signs in, closes the modal and removes ?authRequired from the URL', async () => {
      const user = userEvent.setup();
      signIn.mockResolvedValue(undefined);
      renderModal();

      await fillSignIn(user, 'ana@mail.com', 'secret1');
      await user.keyboard('{Enter}');

      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      expect(signIn).toHaveBeenCalledWith({ email: 'ana@mail.com', password: 'secret1' });
      expect(window.location.search).toBe('');
    });

    it('signs up with username, email and password', async () => {
      const user = userEvent.setup();
      signUp.mockResolvedValue(undefined);
      renderModal();

      await user.click(screen.getByRole('button', { name: 'Sign up', pressed: false }));
      await user.type(usernameInput(), '  ana  ');
      await user.type(emailInput(), ' ana@mail.com ');
      await user.type(passwordInput(), 'long-enough-1');
      await user.keyboard('{Enter}');

      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      expect(signUp).toHaveBeenCalledWith({
        username: 'ana',
        email: 'ana@mail.com',
        password: 'long-enough-1',
      });
    });
  });

  describe('field validation', () => {
    it('shows field errors linked with aria-describedby and does not call the API', async () => {
      const user = userEvent.setup();
      renderModal();

      await user.type(emailInput(), 'not-an-email');
      await user.keyboard('{Enter}');

      const email = emailInput();
      const password = passwordInput();
      expect(email).toHaveAttribute('aria-invalid', 'true');
      expect(password).toHaveAttribute('aria-invalid', 'true');

      const emailMessage = document.getElementById(email.getAttribute('aria-describedby') ?? '');
      const passwordMessage = document.getElementById(
        password.getAttribute('aria-describedby') ?? ''
      );
      expect(emailMessage).toHaveTextContent('Enter a valid email address');
      expect(passwordMessage).toHaveTextContent('Password is required');
      expect(signIn).not.toHaveBeenCalled();
    });

    it('does not apply the new-account password length to sign in (older accounts)', async () => {
      const user = userEvent.setup();
      signIn.mockResolvedValue(undefined);
      renderModal();

      await fillSignIn(user, 'ana@mail.com', '123456');
      await user.keyboard('{Enter}');

      await waitFor(() => expect(signIn).toHaveBeenCalledTimes(1));
    });

    it('shows the password rule on sign up and rejects a short password', async () => {
      const user = userEvent.setup();
      renderModal();

      await user.click(screen.getByRole('button', { name: 'Sign up', pressed: false }));

      const hint = document.getElementById(passwordInput().getAttribute('aria-describedby') ?? '');
      expect(hint).toHaveTextContent('Use 8 to 72 characters.');

      await user.type(usernameInput(), 'ana');
      await user.type(emailInput(), 'ana@mail.com');
      await user.type(passwordInput(), 'short');
      await user.keyboard('{Enter}');

      const message = document.getElementById(
        passwordInput().getAttribute('aria-describedby') ?? ''
      );
      expect(message).toHaveTextContent('Password must be at least 8 characters');
      expect(signUp).not.toHaveBeenCalled();
    });

    it('rejects a username that is too short', async () => {
      const user = userEvent.setup();
      renderModal();

      await user.click(screen.getByRole('button', { name: 'Sign up', pressed: false }));
      await user.type(usernameInput(), 'ab');
      await user.keyboard('{Enter}');

      const message = document.getElementById(
        usernameInput().getAttribute('aria-describedby') ?? ''
      );
      expect(message).toHaveTextContent('Username must be at least 3 characters');
    });
  });

  describe('keyboard and focus', () => {
    it('focuses the first field when it opens', async () => {
      renderModal();

      await waitFor(() => expect(emailInput()).toHaveFocus());
    });

    it('has a dialog with a title and a description', () => {
      renderModal();

      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAccessibleName('Sign in required');
      expect(dialog).toHaveAccessibleDescription(/protected practice areas/i);
    });

    it('can be used only with the keyboard', async () => {
      const user = userEvent.setup();
      signIn.mockResolvedValue(undefined);
      renderModal();

      await waitFor(() => expect(emailInput()).toHaveFocus());
      await user.keyboard('ana@mail.com');
      await user.tab();
      expect(passwordInput()).toHaveFocus();
      await user.keyboard('secret1');
      // password visibility button, then the submit button
      await user.tab();
      await user.tab();
      expect(submitButton()).toHaveFocus();
      await user.keyboard('{Enter}');

      await waitFor(() =>
        expect(signIn).toHaveBeenCalledWith({ email: 'ana@mail.com', password: 'secret1' })
      );
    });

    it('keeps the focus inside the dialog when tabbing', async () => {
      const user = userEvent.setup();
      renderModal();
      const dialog = screen.getByRole('dialog');

      for (let i = 0; i < 12; i += 1) {
        await user.tab();
        expect(dialog.contains(document.activeElement)).toBe(true);
      }
      for (let i = 0; i < 12; i += 1) {
        await user.tab({ shift: true });
        expect(dialog.contains(document.activeElement)).toBe(true);
      }
    });

    it('closes with Escape and gives the focus back to the element that opened it', async () => {
      const user = userEvent.setup();
      const { rerender } = render(
        <>
          <button type="button">Open modal</button>
          <AuthModal isOpen={false} />
        </>
      );
      const trigger = screen.getByRole('button', { name: 'Open modal' });
      trigger.focus();

      rerender(
        <>
          <button type="button">Open modal</button>
          <AuthModal isOpen />
        </>
      );
      await screen.findByRole('dialog');

      await user.keyboard('{Escape}');

      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      expect(trigger).toHaveFocus();
      expect(window.location.search).toBe('');
    });

    it('closes with the close button', async () => {
      const user = userEvent.setup();
      renderModal();

      await user.click(screen.getByRole('button', { name: /close dialog/i }));

      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });

    it('calls onClose when the person dismisses the dialog without signing in', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      render(<AuthModal isOpen onClose={onClose} />);

      await user.click(screen.getByRole('button', { name: /close dialog/i }));
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('does not call onClose after a successful sign in', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      signIn.mockResolvedValue(undefined);
      render(<AuthModal isOpen onClose={onClose} />);

      await fillSignIn(user, 'ana@mail.com', 'secret1');
      await user.keyboard('{Enter}');

      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      expect(onClose).not.toHaveBeenCalled();
    });

    it('marks the active mode with aria-pressed', async () => {
      const user = userEvent.setup();
      renderModal();
      const modes = within(screen.getByRole('group', { name: 'Authentication mode' }));

      expect(modes.getByRole('button', { name: 'Sign in' })).toHaveAttribute(
        'aria-pressed',
        'true'
      );
      expect(modes.getByRole('button', { name: 'Sign up' })).toHaveAttribute(
        'aria-pressed',
        'false'
      );

      await user.click(modes.getByRole('button', { name: 'Sign up' }));

      expect(modes.getByRole('button', { name: 'Sign up' })).toHaveAttribute(
        'aria-pressed',
        'true'
      );
      expect(screen.getByRole('dialog')).toHaveAccessibleName('Create your account');
    });
  });

  describe('redirect after login (SPA-007)', () => {
    it('goes back to the first URL after a successful sign-in', async () => {
      const user = userEvent.setup();
      signIn.mockResolvedValue(undefined);
      window.history.replaceState({}, '', '/?authRequired=true&redirect=%2Fsettings');
      renderModal();

      await fillSignIn(user, 'ana@mail.com', 'secret1');
      await user.click(submitButton());

      await waitFor(() => expect(navigateTo).toHaveBeenCalledWith('/settings'));
      expect(signIn).toHaveBeenCalledWith({ email: 'ana@mail.com', password: 'secret1' });
    });

    it('follows the redirect after sign in without calling onClose', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      signIn.mockResolvedValue(undefined);
      window.history.replaceState({}, '', '/?authRequired=true&redirect=%2Fsettings');
      render(<AuthModal isOpen onClose={onClose} />);

      await fillSignIn(user, 'ana@mail.com', 'secret1');
      await user.click(submitButton());

      await waitFor(() => expect(navigateTo).toHaveBeenCalledWith('/settings'));
      expect(onClose).not.toHaveBeenCalled();
    });

    it('calls onClose and removes redirect from the URL when dismissed', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      window.history.replaceState({}, '', '/?authRequired=true&redirect=%2Fsettings');
      render(<AuthModal isOpen onClose={onClose} />);

      await user.click(screen.getByRole('button', { name: /close dialog/i }));

      expect(onClose).toHaveBeenCalledTimes(1);
      expect(navigateTo).not.toHaveBeenCalled();
      expect(window.location.search).toBe('');
    });

    it('never follows a redirect to another site', async () => {
      const user = userEvent.setup();
      signIn.mockResolvedValue(undefined);
      window.history.replaceState({}, '', '/?authRequired=true&redirect=%2F%2Fevil.test');
      renderModal();

      await fillSignIn(user, 'ana@mail.com', 'secret1');
      await user.click(submitButton());

      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      expect(navigateTo).not.toHaveBeenCalled();
      expect(window.location.search).toBe('');
    });

    it('returns at once when the session is restored without the form (silent refresh)', () => {
      vi.mocked(useAuth).mockReturnValue({
        signIn,
        signUp,
        isAuthenticated: true,
        isLoading: false,
        user: null,
        signOut: vi.fn(),
        hydrationError: null,
      });
      window.history.replaceState({}, '', '/?authRequired=true&redirect=%2Ftests%2F1');
      renderModal();

      expect(navigateTo).toHaveBeenCalledWith('/tests/1');
    });

    it('waits for hydration before deciding', () => {
      vi.mocked(useAuth).mockReturnValue({
        signIn,
        signUp,
        isAuthenticated: false,
        isLoading: true,
        user: null,
        signOut: vi.fn(),
        hydrationError: null,
      });
      window.history.replaceState({}, '', '/?authRequired=true&redirect=%2Ftests%2F1');
      renderModal();

      expect(navigateTo).not.toHaveBeenCalled();
    });

    it('removes authRequired and redirect from the URL when closed', async () => {
      const user = userEvent.setup();
      window.history.replaceState({}, '', '/?authRequired=true&redirect=%2Fsettings');
      renderModal();

      await user.keyboard('{Escape}');

      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      expect(window.location.search).toBe('');
      expect(navigateTo).not.toHaveBeenCalled();
    });
  });
});
