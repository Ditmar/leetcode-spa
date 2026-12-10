import { Box } from '@mui/material';
import { useEffect, useState } from 'react';

import { Button } from '../../../component-catalog/button/Button';
import { Dialog } from '../../../component-catalog/dialog/Dialog';
import {
  AUTH_REQUIRED_PARAM,
  REDIRECT_PARAM,
  navigateTo,
  readRedirectTarget,
} from '../../../services/auth/authRedirect';
import { useAuth } from '../../../services/auth/useAuth';

import AuthModalForm from './AuthModal.Form';

import type { AuthMode } from './AuthModal.Form';

interface AuthModalProps {
  isOpen: boolean;
  /** Called when the user dismisses the dialog without signing in. */
  onClose?: () => void;
}

const MODE_TITLES: Record<AuthMode, string> = {
  signin: 'Sign in required',
  signup: 'Create your account',
};

const MODE_LABELS: Record<AuthMode, string> = {
  signin: 'Sign in',
  signup: 'Sign up',
};

const MODES: AuthMode[] = ['signin', 'signup'];

function removeAuthRequiredParam() {
  const url = new URL(window.location.href);
  url.searchParams.delete(AUTH_REQUIRED_PARAM);
  url.searchParams.delete(REDIRECT_PARAM);
  window.history.replaceState({}, document.title, `${url.pathname}${url.search}${url.hash}`);
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { signIn, signUp, isAuthenticated, isLoading } = useAuth();
  return (
    <AuthModalView
      isOpen={isOpen}
      signIn={signIn}
      signUp={signUp}
      isAuthenticated={isAuthenticated}
      isLoading={isLoading}
    />
  );
}

type AuthModalViewProps = AuthModalProps &
  Pick<ReturnType<typeof useAuth>, 'signIn' | 'signUp' | 'isAuthenticated' | 'isLoading'>;

export function AuthModalView({
  isOpen,
  signIn,
  signUp,
  isAuthenticated,
  isLoading,
}: AuthModalViewProps) {
  const [open, setOpen] = useState(isOpen);
  const [mode, setMode] = useState<AuthMode>('signin');

  useEffect(() => {
    setOpen(isOpen);
  }, [isOpen]);

  // SPA-007: a protected page sent us here with ?redirect=. If the session comes back
  // without the form (the BFF refreshed an expired access token in /api/auth/me),
  // go back to the first URL right away.
  useEffect(() => {
    if (!open || isLoading || !isAuthenticated) return;
    const target = readRedirectTarget(window.location.search);
    if (target) navigateTo(target);
  }, [open, isLoading, isAuthenticated]);

  const closeDialog = () => {
    removeAuthRequiredParam();
    setOpen(false);
  };

  // The user dismissed the dialog (close button, Escape, backdrop) without signing in.
  const handleDismiss = () => {
    closeDialog();
    onClose?.();
  };

  // After a successful sign in, return to the protected page that asked for it (SPA-007).
  // Otherwise just close the dialog: a success is not a dismissal, so `onClose` is not called.
  const handleSuccess = () => {
    const target = readRedirectTarget(window.location.search);
    if (target) {
      navigateTo(target);
      return;
    }
    closeDialog();
  };

  // The catalog Dialog (MUI) traps focus, closes on Escape and gives focus back to the
  // element that had it before the dialog opened.
  return (
    <Dialog
      open={open}
      onClose={handleDismiss}
      title={MODE_TITLES[mode]}
      description="Continue with your account to access protected practice areas and keep your progress in sync."
      maxWidth="xs"
    >
      <Box role="group" aria-label="Authentication mode" sx={{ display: 'flex', gap: 1, mb: 2 }}>
        {MODES.map((item) => (
          <Button
            key={item}
            size="small"
            variant={mode === item ? 'contained' : 'outlined'}
            aria-pressed={mode === item}
            onClick={() => setMode(item)}
          >
            {MODE_LABELS[item]}
          </Button>
        ))}
      </Box>
      {/* `key` gives each mode a fresh form, so errors and values do not carry over. */}
      <AuthModalForm
        key={mode}
        mode={mode}
        onSignIn={signIn}
        onSignUp={signUp}
        onSuccess={handleSuccess}
      />
    </Dialog>
  );
}
