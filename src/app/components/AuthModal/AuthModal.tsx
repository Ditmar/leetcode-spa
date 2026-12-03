import { Box } from '@mui/material';
import { useEffect, useState } from 'react';

import { Button } from '../../../component-catalog/button/Button';
import { Dialog } from '../../../component-catalog/dialog/Dialog';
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
  url.searchParams.delete('authRequired');
  window.history.replaceState({}, document.title, `${url.pathname}${url.search}${url.hash}`);
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { signIn, signUp } = useAuth();
  const [open, setOpen] = useState(isOpen);
  const [mode, setMode] = useState<AuthMode>('signin');

  useEffect(() => {
    setOpen(isOpen);
  }, [isOpen]);

  const closeDialog = () => {
    removeAuthRequiredParam();
    setOpen(false);
  };

  // The user dismissed the dialog (close button, Escape, backdrop) without signing in.
  const handleDismiss = () => {
    closeDialog();
    onClose?.();
  };

  // A successful sign in or sign up closes the dialog but is not a dismissal, so `onClose`
  // is not called.
  const handleSuccess = () => {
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
