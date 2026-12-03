import { zodResolver } from '@hookform/resolvers/zod';
import { Box } from '@mui/material';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { Alert } from '../../../component-catalog/Alert/Alert';
import { Button } from '../../../component-catalog/button/Button';
import { Input } from '../../../component-catalog/input/Input';

import { getAuthErrorField, getAuthErrorMessage } from './AuthModal.errors';
import { PASSWORD_RULE_HINT, signInSchema, signUpSchema } from './AuthModal.schema';

import type { SignInPayload, SignUpPayload } from '../../../services/auth/authService.types';
import type { Control, Resolver } from 'react-hook-form';

export type AuthMode = 'signin' | 'signup';

interface AuthFormValues {
  username: string;
  email: string;
  password: string;
}

interface AuthFieldProps {
  control: Control<AuthFormValues>;
  name: keyof AuthFormValues;
  label: string;
  autoComplete: string;
  type?: 'text' | 'email' | 'password';
  hint?: string;
}

// The error text is the Input `helperText`, so the Input links it to the field with
// `aria-describedby` and marks the field `aria-invalid`.
function AuthField({ control, name, label, autoComplete, type = 'text', hint }: AuthFieldProps) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { ref, ...field }, fieldState }) => (
        <Input
          {...field}
          inputRef={ref}
          label={label}
          type={type}
          autoComplete={autoComplete}
          error={Boolean(fieldState.error)}
          helperText={fieldState.error?.message ?? hint}
          fullWidth
          required
        />
      )}
    />
  );
}

interface AuthModalFormProps {
  mode: AuthMode;
  onSignIn: (payload: SignInPayload) => Promise<void>;
  onSignUp: (payload: SignUpPayload) => Promise<void>;
  onSuccess: () => void;
}

export default function AuthModalForm({ mode, onSignIn, onSignUp, onSuccess }: AuthModalFormProps) {
  const isSignUp = mode === 'signup';
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setFocus,
    watch,
    formState: { isSubmitting },
  } = useForm<AuthFormValues>({
    // Zod 4 schema generics do not match RHF's Resolver<TFieldValues> (same cast as Form.hook).
    resolver: zodResolver(
      isSignUp ? signUpSchema : signInSchema
    ) as unknown as Resolver<AuthFormValues>,
    defaultValues: { username: '', email: '', password: '' },
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });

  // Focus the first field when the form opens (and when the mode changes).
  useEffect(() => {
    setFocus(isSignUp ? 'username' : 'email');
  }, [isSignUp, setFocus]);

  // The server error describes the last values sent. Once the person edits a field it is stale.
  useEffect(() => {
    const subscription = watch((_values, { type }) => {
      if (type === 'change') setServerError(null);
    });

    return () => subscription.unsubscribe();
  }, [watch]);

  const submit = handleSubmit(async (values) => {
    setServerError(null);

    try {
      if (isSignUp) {
        await onSignUp({
          username: values.username,
          email: values.email,
          password: values.password,
        });
      } else {
        await onSignIn({ email: values.email, password: values.password });
      }
      onSuccess();
    } catch (error) {
      setServerError(getAuthErrorMessage(error));
      // Put the cursor on the field to fix. The error itself is announced by the alert.
      setFocus(getAuthErrorField(error));
    }
  });

  return (
    <Box
      component="form"
      noValidate
      onSubmit={submit}
      aria-busy={isSubmitting}
      sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
    >
      {isSignUp && (
        <AuthField control={control} name="username" label="Username" autoComplete="username" />
      )}
      <AuthField control={control} name="email" label="Email" type="email" autoComplete="email" />
      <AuthField
        control={control}
        name="password"
        label="Password"
        type="password"
        autoComplete={isSignUp ? 'new-password' : 'current-password'}
        hint={isSignUp ? PASSWORD_RULE_HINT : undefined}
      />
      {serverError && <Alert severity="error" title={serverError} />}
      <Button type="submit" fullWidth disabled={isSubmitting}>
        {isSubmitting ? 'Please wait...' : isSignUp ? 'Sign up' : 'Sign in'}
      </Button>
    </Box>
  );
}
