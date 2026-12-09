import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import MuiThemeProvider from '../../../style-library/provider/MuiThemeProvider';

import { SettingsContent } from './SettingsView';

import type { UserPreferences, UserProfile } from '../../../services/user/userService.types';

const mockGetProfile = vi.fn();
const mockGetPreferences = vi.fn();
const mockUpdateProfile = vi.fn();
const mockUpdatePreferences = vi.fn();
const mockUploadAvatar = vi.fn();
const mockDeleteAccount = vi.fn();
const mockHydrateFromServer = vi.fn();
const mockSignOut = vi.fn();

vi.mock('../../../services/user/userService', () => ({
  userService: {
    getProfile: (...args: unknown[]) => mockGetProfile(...args),
    getPreferences: (...args: unknown[]) => mockGetPreferences(...args),
    updateProfile: (...args: unknown[]) => mockUpdateProfile(...args),
    updatePreferences: (...args: unknown[]) => mockUpdatePreferences(...args),
    uploadAvatar: (...args: unknown[]) => mockUploadAvatar(...args),
    deleteAccount: (...args: unknown[]) => mockDeleteAccount(...args),
  },
}));

vi.mock('../../../services/auth/authService.active', () => ({
  default: {
    hydrateFromServer: (...args: unknown[]) => mockHydrateFromServer(...args),
    signOut: (...args: unknown[]) => mockSignOut(...args),
  },
}));

const sampleProfile: UserProfile = {
  id: 'user-1',
  username: 'alice_dev',
  email: 'alice@example.com',
  displayName: 'Alice',
  bio: 'Initial bio',
  avatarUrl: 'https://example.com/old.png',
  joinedAt: '2025-01-15T10:00:00.000Z',
  role: 'user',
  badges: [],
  stats: { totalSolved: 10, acceptanceRate: 70 },
};

const samplePreferences: UserPreferences = {
  defaultLanguage: 'javascript',
  theme: 'light',
  editorFontSize: 14,
  editorTabSize: 2,
};

function renderWithTheme(ui: React.ReactElement) {
  return render(<MuiThemeProvider>{ui}</MuiThemeProvider>);
}

describe('SettingsView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockHydrateFromServer.mockResolvedValue(null);
    mockSignOut.mockResolvedValue(undefined);
  });

  it('updates display name and bio via userService.updateProfile', async () => {
    mockUpdateProfile.mockResolvedValueOnce({
      ...sampleProfile,
      displayName: 'Alice Updated',
      bio: 'New bio text',
    });

    renderWithTheme(
      <SettingsContent initialProfile={sampleProfile} initialPreferences={samplePreferences} />
    );

    fireEvent.change(screen.getByLabelText('Display name'), {
      target: { value: 'Alice Updated' },
    });
    fireEvent.change(screen.getByLabelText('Bio'), {
      target: { value: 'New bio text' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save profile' }));

    await waitFor(() => {
      expect(mockUpdateProfile).toHaveBeenCalledWith({
        displayName: 'Alice Updated',
        bio: 'New bio text',
      });
      expect(screen.getByText('Profile details saved.')).toBeInTheDocument();
    });
  });

  it('updates preferences and syncs theme selection', async () => {
    mockUpdatePreferences.mockResolvedValueOnce({
      defaultLanguage: 'python',
      theme: 'dark',
      editorFontSize: 16,
      editorTabSize: 4,
    });

    renderWithTheme(
      <SettingsContent initialProfile={sampleProfile} initialPreferences={samplePreferences} />
    );

    fireEvent.mouseDown(screen.getByLabelText('Default language'));
    fireEvent.click(screen.getByRole('option', { name: 'Python' }));

    fireEvent.mouseDown(screen.getByLabelText('Theme'));
    fireEvent.click(screen.getByRole('option', { name: 'Dark' }));

    fireEvent.change(screen.getByLabelText('Editor font size (px)'), {
      target: { value: '16' },
    });

    fireEvent.mouseDown(screen.getByLabelText('Editor tab size'));
    fireEvent.click(screen.getByRole('option', { name: '4 spaces' }));

    fireEvent.click(screen.getByRole('button', { name: 'Save preferences' }));

    await waitFor(() => {
      expect(mockUpdatePreferences).toHaveBeenCalledWith({
        defaultLanguage: 'python',
        theme: 'dark',
        editorFontSize: 16,
        editorTabSize: 4,
      });
      expect(screen.getByText('Preferences saved.')).toBeInTheDocument();
    });
  });

  it('validates avatar type/size and uploads a valid image', async () => {
    mockUploadAvatar.mockResolvedValueOnce({
      avatarUrl: 'https://cdn.example.com/new-avatar.png',
    });

    renderWithTheme(
      <SettingsContent initialProfile={sampleProfile} initialPreferences={samplePreferences} />
    );

    const fileInput = screen.getByLabelText('Choose avatar image');

    const badFile = new File(['gifdata'], 'anim.gif', { type: 'image/gif' });
    fireEvent.change(fileInput, { target: { files: [badFile] } });
    expect(screen.getByText('Avatar must be a JPEG, PNG, or WEBP image.')).toBeInTheDocument();
    expect(mockUploadAvatar).not.toHaveBeenCalled();

    const validFile = new File(['pngdata'], 'avatar.png', { type: 'image/png' });
    fireEvent.change(fileInput, { target: { files: [validFile] } });
    expect(screen.getByText('Selected: avatar.png')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Upload avatar' }));

    await waitFor(() => {
      expect(mockUploadAvatar).toHaveBeenCalledWith(validFile);
      expect(screen.getByText('Avatar updated successfully.')).toBeInTheDocument();
    });
  });

  it('asks for password confirmation on delete account and signs the user out', async () => {
    const onAccountDeleted = vi.fn();
    mockDeleteAccount.mockResolvedValueOnce(undefined);

    renderWithTheme(
      <SettingsContent
        initialProfile={sampleProfile}
        initialPreferences={samplePreferences}
        onAccountDeleted={onAccountDeleted}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Delete account' }));
    expect(screen.getByText('Confirm account deletion')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Confirm password'), {
      target: { value: '123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Permanently delete account' }));
    expect(
      screen.getByText('Please enter your password (minimum 6 characters).')
    ).toBeInTheDocument();
    expect(mockDeleteAccount).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText('Confirm password'), {
      target: { value: 'secret-password' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Permanently delete account' }));

    await waitFor(() => {
      expect(mockDeleteAccount).toHaveBeenCalledWith({
        confirmationPassword: 'secret-password',
      });
      expect(mockSignOut).toHaveBeenCalledTimes(1);
      expect(onAccountDeleted).toHaveBeenCalledTimes(1);
    });
  });

  it('shows sign-in prompt when unauthenticated after client hydration', async () => {
    mockHydrateFromServer.mockResolvedValueOnce(null);

    renderWithTheme(<SettingsContent initialProfile={null} initialPreferences={null} />);

    await waitFor(() => {
      expect(screen.getByText('Sign in required')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
        'href',
        '/login?redirect=/settings'
      );
    });
  });

  it('displays server ApiError messages directly instead of generic fallbacks', async () => {
    mockUpdateProfile.mockRejectedValueOnce({
      status: 400,
      code: 'BAD_REQUEST',
      message: 'Display name contains invalid characters',
    });

    renderWithTheme(
      <SettingsContent initialProfile={sampleProfile} initialPreferences={samplePreferences} />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Save profile' }));

    await waitFor(() => {
      expect(screen.getByText('Display name contains invalid characters')).toBeInTheDocument();
    });
  });
});
