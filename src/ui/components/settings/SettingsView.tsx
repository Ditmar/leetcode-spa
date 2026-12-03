import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import PhotoCameraOutlinedIcon from '@mui/icons-material/PhotoCameraOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Select from '@mui/material/Select';
import Skeleton from '@mui/material/Skeleton';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useCallback, useEffect, useState } from 'react';

import { Alert } from '../../../component-catalog/Alert/Alert';
import { Avatar } from '../../../component-catalog/Avatar/Avatar';
import { isApiError } from '../../../services/api/apiClient';
import authService from '../../../services/auth/authService.active';
import {
  AUTH_SIGN_IN_EVENT,
  AUTH_SIGN_OUT_EVENT,
} from '../../../services/auth/authService.constants';
import { userService } from '../../../services/user/userService';
import ClientOnlyMuiProvider from '../../../style-library/ClientOnlyMuiProvider';
import { useThemeMode } from '../../../style-library/provider/MuiThemeProvider';

import type {
  SupportedLanguage,
  UserPreferences,
  UserProfile,
} from '../../../services/user/userService.types';
import type { ThemeMode } from '../../../style-library/provider/MuiThemeProvider';
import type { ChangeEvent, FormEvent } from 'react';

export interface SettingsViewProps {
  initialProfile?: UserProfile | null;
  initialPreferences?: UserPreferences | null;
  /** Optional override for post-delete redirect (defaults to assigning `/`). */
  onAccountDeleted?: () => void;
}

const MAX_DISPLAY_NAME_LENGTH = 50;
const MAX_BIO_LENGTH = 256;
const MAX_AVATAR_SIZE_BYTES = 2 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MIN_PASSWORD_LENGTH = 6;
const MIN_FONT_SIZE = 12;
const MAX_FONT_SIZE = 24;

const DEFAULT_PREFERENCES: UserPreferences = {
  defaultLanguage: 'javascript',
  theme: 'system',
  editorFontSize: 14,
  editorTabSize: 2,
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (isApiError(err) && err.message) {
    return err.message;
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}

/**
 * Interactive account settings content rendered inside a MUI theme provider.
 * Exported separately so unit tests can wrap it directly with MuiThemeProvider.
 */
export function SettingsContent({
  initialProfile = null,
  initialPreferences = null,
  onAccountDeleted,
}: SettingsViewProps) {
  const { setMode } = useThemeMode();

  const [profile, setProfile] = useState<UserProfile | null>(initialProfile);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [unauthenticated, setUnauthenticated] = useState<boolean>(initialProfile === null);

  // Avatar state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [avatarSaving, setAvatarSaving] = useState<boolean>(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [avatarSuccess, setAvatarSuccess] = useState<string | null>(null);

  // Profile form state
  const [displayName, setDisplayName] = useState<string>(initialProfile?.displayName ?? '');
  const [bio, setBio] = useState<string>(initialProfile?.bio ?? '');
  const [profileSaving, setProfileSaving] = useState<boolean>(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);

  // Preferences form state
  const resolvedInitialPrefs = initialPreferences ?? DEFAULT_PREFERENCES;
  const [defaultLanguage, setDefaultLanguage] = useState<SupportedLanguage>(
    resolvedInitialPrefs.defaultLanguage
  );
  const [themePref, setThemePref] = useState<ThemeMode>(resolvedInitialPrefs.theme);
  const [editorFontSize, setEditorFontSize] = useState<number>(resolvedInitialPrefs.editorFontSize);
  const [editorTabSize, setEditorTabSize] = useState<2 | 4>(resolvedInitialPrefs.editorTabSize);
  const [prefsSaving, setPrefsSaving] = useState<boolean>(false);
  const [prefsError, setPrefsError] = useState<string | null>(null);
  const [prefsSuccess, setPrefsSuccess] = useState<string | null>(null);

  // Delete account modal state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [confirmationPassword, setConfirmationPassword] = useState<string>('');
  const [deleteSaving, setDeleteSaving] = useState<boolean>(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const applyLoadedData = useCallback(
    (loadedProfile: UserProfile, loadedPrefs: UserPreferences) => {
      setProfile(loadedProfile);
      setDisplayName(loadedProfile.displayName ?? '');
      setBio(loadedProfile.bio ?? '');
      setDefaultLanguage(loadedPrefs.defaultLanguage);
      setThemePref(loadedPrefs.theme);
      setEditorFontSize(loadedPrefs.editorFontSize);
      setEditorTabSize(loadedPrefs.editorTabSize);
    },
    []
  );

  const fetchSettingsData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    setUnauthenticated(false);
    try {
      const [loadedProfile, loadedPrefs] = await Promise.all([
        userService.getProfile(),
        userService.getPreferences(),
      ]);
      applyLoadedData(loadedProfile, loadedPrefs);
    } catch (err) {
      if (isApiError(err) && err.status === 401) {
        setProfile(null);
        setUnauthenticated(true);
        return;
      }
      setLoadError('Could not load your account settings.');
    } finally {
      setLoading(false);
    }
  }, [applyLoadedData]);

  useEffect(() => {
    let cancelled = false;

    async function hydrateIfNeeded() {
      if (initialProfile && initialPreferences) return;
      setLoading(true);
      try {
        const session = await authService.hydrateFromServer();
        if (cancelled) return;
        if (!session) {
          setUnauthenticated(true);
          return;
        }
        await fetchSettingsData();
      } catch {
        if (!cancelled) setUnauthenticated(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    hydrateIfNeeded();

    function handleSignIn() {
      void fetchSettingsData();
    }

    function handleSignOut() {
      setProfile(null);
      setUnauthenticated(true);
    }

    window.addEventListener(AUTH_SIGN_IN_EVENT, handleSignIn);
    window.addEventListener(AUTH_SIGN_OUT_EVENT, handleSignOut);
    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_SIGN_IN_EVENT, handleSignIn);
      window.removeEventListener(AUTH_SIGN_OUT_EVENT, handleSignOut);
    };
  }, [fetchSettingsData, initialPreferences, initialProfile]);

  useEffect(() => {
    return () => {
      if (previewUrl && typeof URL.revokeObjectURL === 'function') {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setAvatarError(null);
    setAvatarSuccess(null);
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      setSelectedFile(null);
      setAvatarError('Avatar must be a JPEG, PNG, or WEBP image.');
      return;
    }

    if (file.size > MAX_AVATAR_SIZE_BYTES) {
      setSelectedFile(null);
      setAvatarError('Avatar size cannot exceed 2 MB.');
      return;
    }

    if (previewUrl && typeof URL.revokeObjectURL === 'function') {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(file);
    if (typeof URL.createObjectURL === 'function') {
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleAvatarUpload = async () => {
    if (!selectedFile) return;
    setAvatarSaving(true);
    setAvatarError(null);
    setAvatarSuccess(null);
    try {
      const { avatarUrl } = await userService.uploadAvatar(selectedFile);
      setProfile((prev) => (prev ? { ...prev, avatarUrl } : prev));
      setSelectedFile(null);
      if (previewUrl && typeof URL.revokeObjectURL === 'function') {
        URL.revokeObjectURL(previewUrl);
      }
      setPreviewUrl(null);
      setAvatarSuccess('Avatar updated successfully.');
    } catch (err) {
      setAvatarError(getErrorMessage(err, 'Failed to upload avatar.'));
    } finally {
      setAvatarSaving(false);
    }
  };

  const handleProfileSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setProfileError(null);
    setProfileSuccess(null);

    const trimmedName = displayName.trim();
    const trimmedBio = bio.trim();

    if (trimmedName.length > MAX_DISPLAY_NAME_LENGTH) {
      setProfileError(`Display name cannot exceed ${MAX_DISPLAY_NAME_LENGTH} characters.`);
      return;
    }
    if (trimmedBio.length > MAX_BIO_LENGTH) {
      setProfileError(`Bio cannot exceed ${MAX_BIO_LENGTH} characters.`);
      return;
    }

    setProfileSaving(true);
    try {
      const updated = await userService.updateProfile({
        displayName: trimmedName,
        bio: trimmedBio,
      });
      setProfile(updated);
      setDisplayName(updated.displayName ?? trimmedName);
      setBio(updated.bio ?? trimmedBio);
      setProfileSuccess('Profile details saved.');
    } catch (err) {
      setProfileError(getErrorMessage(err, 'Failed to update profile details.'));
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePreferencesSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setPrefsError(null);
    setPrefsSuccess(null);

    if (
      !Number.isFinite(editorFontSize) ||
      editorFontSize < MIN_FONT_SIZE ||
      editorFontSize > MAX_FONT_SIZE
    ) {
      setPrefsError(`Editor font size must be between ${MIN_FONT_SIZE} and ${MAX_FONT_SIZE}px.`);
      return;
    }

    setPrefsSaving(true);
    try {
      const updated = await userService.updatePreferences({
        defaultLanguage,
        theme: themePref,
        editorFontSize,
        editorTabSize,
      });
      setDefaultLanguage(updated.defaultLanguage);
      setThemePref(updated.theme);
      setEditorFontSize(updated.editorFontSize);
      setEditorTabSize(updated.editorTabSize);
      setMode(updated.theme);
      setPrefsSuccess('Preferences saved.');
    } catch (err) {
      setPrefsError(getErrorMessage(err, 'Failed to save preferences.'));
    } finally {
      setPrefsSaving(false);
    }
  };

  const handleOpenDeleteDialog = () => {
    setDeleteError(null);
    setConfirmationPassword('');
    setDeleteDialogOpen(true);
  };

  const handleCloseDeleteDialog = () => {
    if (deleteSaving) return;
    setDeleteDialogOpen(false);
    setDeleteError(null);
  };

  const handleConfirmDeleteAccount = async (event: FormEvent) => {
    event.preventDefault();
    setDeleteError(null);

    if (confirmationPassword.length < MIN_PASSWORD_LENGTH) {
      setDeleteError(`Please enter your password (minimum ${MIN_PASSWORD_LENGTH} characters).`);
      return;
    }

    setDeleteSaving(true);
    try {
      await userService.deleteAccount({ confirmationPassword });
      await authService.signOut();
      setDeleteDialogOpen(false);
      if (onAccountDeleted) {
        onAccountDeleted();
      } else if (typeof window !== 'undefined') {
        window.location.assign('/');
      }
    } catch (err) {
      setDeleteError(
        getErrorMessage(err, 'Could not delete your account. Please verify your password.')
      );
    } finally {
      setDeleteSaving(false);
    }
  };

  if (loading && !profile) {
    return (
      <Box data-testid="settings-loading" sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Skeleton variant="rounded" height={140} />
        <Skeleton variant="rounded" height={240} />
        <Skeleton variant="rounded" height={240} />
      </Box>
    );
  }

  if (unauthenticated && !profile) {
    return (
      <Alert severity="info" title="Sign in required">
        <Typography variant="body2" sx={{ mb: 1.5 }}>
          Sign in to manage your profile details, editor preferences, avatar, and account settings.
        </Typography>
        <Button variant="contained" size="small" href="/login?redirect=/settings">
          Sign in
        </Button>
      </Alert>
    );
  }

  if (loadError && !profile) {
    return (
      <Alert severity="error" title="Could not load settings">
        <Typography variant="body2" sx={{ mb: 1.5 }}>
          {loadError}
        </Typography>
        <Button variant="outlined" size="small" onClick={fetchSettingsData}>
          Retry
        </Button>
      </Alert>
    );
  }

  if (!profile) {
    return null;
  }

  const avatarLabel = profile.displayName?.trim() || profile.username;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
            Account Settings
          </Typography>
          <Typography variant="body2" sx={{ color: 'var(--muted-foreground)' }}>
            Manage your public profile, coding preferences, and account security.
          </Typography>
        </Box>
        <Button variant="outlined" size="small" href="/profile">
          Back to profile
        </Button>
      </Box>

      {/* Avatar section */}
      <Paper
        variant="outlined"
        sx={{ p: 3, bgcolor: 'var(--card)', borderColor: 'var(--border)', borderRadius: 2 }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
          Profile Avatar
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5, flexWrap: 'wrap' }}>
          <Avatar
            size="xl"
            variant="primary"
            src={previewUrl ?? profile.avatarUrl}
            alt={avatarLabel}
          >
            {getInitials(avatarLabel)}
          </Avatar>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              <Button
                component="label"
                variant="outlined"
                size="small"
                startIcon={<PhotoCameraOutlinedIcon fontSize="small" />}
              >
                Choose image
                <input
                  type="file"
                  hidden
                  aria-label="Choose avatar image"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                />
              </Button>
              <Button
                variant="contained"
                size="small"
                disabled={!selectedFile || avatarSaving}
                onClick={handleAvatarUpload}
              >
                {avatarSaving ? 'Uploading...' : 'Upload avatar'}
              </Button>
            </Box>
            <Typography variant="caption" sx={{ color: 'var(--muted-foreground)' }}>
              {selectedFile ? `Selected: ${selectedFile.name}` : 'JPEG, PNG, or WEBP up to 2 MB.'}
            </Typography>
          </Box>
        </Box>
        {avatarError && (
          <Box sx={{ mt: 2 }}>
            <Alert severity="error" title="Avatar error">
              {avatarError}
            </Alert>
          </Box>
        )}
        {avatarSuccess && (
          <Box sx={{ mt: 2 }}>
            <Alert severity="success" title="Avatar updated">
              {avatarSuccess}
            </Alert>
          </Box>
        )}
      </Paper>

      {/* Profile details section */}
      <Paper
        component="form"
        onSubmit={handleProfileSubmit}
        variant="outlined"
        sx={{ p: 3, bgcolor: 'var(--card)', borderColor: 'var(--border)', borderRadius: 2 }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
          Public Profile
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            label="Display name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            inputProps={{ maxLength: MAX_DISPLAY_NAME_LENGTH }}
            helperText={`${displayName.length}/${MAX_DISPLAY_NAME_LENGTH}`}
            fullWidth
          />
          <TextField
            label="Bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            multiline
            rows={3}
            inputProps={{ maxLength: MAX_BIO_LENGTH }}
            helperText={`${bio.length}/${MAX_BIO_LENGTH}`}
            fullWidth
          />
          {profileError && (
            <Alert severity="error" title="Profile update failed">
              {profileError}
            </Alert>
          )}
          {profileSuccess && (
            <Alert severity="success" title="Profile updated">
              {profileSuccess}
            </Alert>
          )}
          <Box>
            <Button type="submit" variant="contained" disabled={profileSaving}>
              {profileSaving ? 'Saving...' : 'Save profile'}
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* Preferences section */}
      <Paper
        component="form"
        onSubmit={handlePreferencesSubmit}
        variant="outlined"
        sx={{ p: 3, bgcolor: 'var(--card)', borderColor: 'var(--border)', borderRadius: 2 }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
          Editor & Appearance Preferences
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
            gap: 2,
          }}
        >
          <FormControl fullWidth>
            <InputLabel id="default-language-label">Default language</InputLabel>
            <Select
              labelId="default-language-label"
              label="Default language"
              value={defaultLanguage}
              onChange={(e) => setDefaultLanguage(e.target.value as SupportedLanguage)}
            >
              <MenuItem value="javascript">JavaScript</MenuItem>
              <MenuItem value="python">Python</MenuItem>
              <MenuItem value="java">Java</MenuItem>
              <MenuItem value="cpp">C++</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel id="theme-preference-label">Theme</InputLabel>
            <Select
              labelId="theme-preference-label"
              label="Theme"
              value={themePref}
              onChange={(e) => setThemePref(e.target.value as ThemeMode)}
            >
              <MenuItem value="light">Light</MenuItem>
              <MenuItem value="dark">Dark</MenuItem>
              <MenuItem value="system">System</MenuItem>
            </Select>
          </FormControl>

          <TextField
            label="Editor font size (px)"
            type="number"
            value={editorFontSize}
            onChange={(e) => setEditorFontSize(Number(e.target.value))}
            inputProps={{ min: MIN_FONT_SIZE, max: MAX_FONT_SIZE }}
            helperText={`Between ${MIN_FONT_SIZE}px and ${MAX_FONT_SIZE}px`}
            fullWidth
          />

          <FormControl fullWidth>
            <InputLabel id="tab-size-label">Editor tab size</InputLabel>
            <Select
              labelId="tab-size-label"
              label="Editor tab size"
              value={editorTabSize}
              onChange={(e) => setEditorTabSize(Number(e.target.value) as 2 | 4)}
            >
              <MenuItem value={2}>2 spaces</MenuItem>
              <MenuItem value={4}>4 spaces</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {prefsError && (
          <Box sx={{ mt: 2 }}>
            <Alert severity="error" title="Preferences update failed">
              {prefsError}
            </Alert>
          </Box>
        )}
        {prefsSuccess && (
          <Box sx={{ mt: 2 }}>
            <Alert severity="success" title="Preferences updated">
              {prefsSuccess}
            </Alert>
          </Box>
        )}
        <Box sx={{ mt: 2 }}>
          <Button type="submit" variant="contained" disabled={prefsSaving}>
            {prefsSaving ? 'Saving...' : 'Save preferences'}
          </Button>
        </Box>
      </Paper>

      {/* Danger zone */}
      <Paper
        variant="outlined"
        sx={{
          p: 3,
          bgcolor: 'var(--card)',
          borderColor: 'error.main',
          borderRadius: 2,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600, color: 'error.main', mb: 1 }}>
          Danger Zone
        </Typography>
        <Typography variant="body2" sx={{ color: 'var(--muted-foreground)', mb: 2 }}>
          Permanently deleting your account removes your profile, preferences, and submission
          history. This action cannot be undone.
        </Typography>
        <Button
          variant="outlined"
          color="error"
          startIcon={<DeleteOutlineIcon fontSize="small" />}
          onClick={handleOpenDeleteDialog}
        >
          Delete account
        </Button>
      </Paper>

      <Dialog open={deleteDialogOpen} onClose={handleCloseDeleteDialog} fullWidth maxWidth="xs">
        <Box component="form" onSubmit={handleConfirmDeleteAccount}>
          <DialogTitle>Confirm account deletion</DialogTitle>
          <DialogContent>
            <DialogContentText sx={{ mb: 2 }}>
              Enter your current password to permanently delete your account and sign out.
            </DialogContentText>
            <TextField
              autoFocus
              fullWidth
              type="password"
              label="Confirm password"
              value={confirmationPassword}
              onChange={(e) => setConfirmationPassword(e.target.value)}
              disabled={deleteSaving}
            />
            {deleteError && (
              <Box sx={{ mt: 2 }}>
                <Alert severity="error" title="Deletion failed">
                  {deleteError}
                </Alert>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDeleteDialog} disabled={deleteSaving}>
              Cancel
            </Button>
            <Button type="submit" color="error" variant="contained" disabled={deleteSaving}>
              {deleteSaving ? 'Deleting...' : 'Permanently delete account'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
}

/**
 * Interactive settings page island wrapped in ClientOnlyMuiProvider.
 */
export default function SettingsView(props: SettingsViewProps) {
  return (
    <ClientOnlyMuiProvider>
      <SettingsContent {...props} />
    </ClientOnlyMuiProvider>
  );
}
