import { act, render, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import authService from '../../services/auth/authService.active';
import { AUTH_SIGN_IN_EVENT } from '../../services/auth/authService.constants';
import { userService } from '../../services/user/userService';

import MuiThemeProvider, { useThemeMode } from './MuiThemeProvider';

import type { ReactNode } from 'react';

describe('MuiThemeProvider', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    document.cookie = 'theme=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
    document.documentElement.className = '';
    document.documentElement.removeAttribute('data-theme');
  });

  it('provides default theme context', () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <MuiThemeProvider defaultMode="light">{children}</MuiThemeProvider>
    );

    const { result } = renderHook(() => useThemeMode(), { wrapper });

    expect(result.current.mode).toBe('light');
    expect(result.current.isDark).toBe(false);
  });

  it('updates mode and synchronizes documentElement and localStorage', () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <MuiThemeProvider defaultMode="light">{children}</MuiThemeProvider>
    );

    const { result } = renderHook(() => useThemeMode(), { wrapper });

    act(() => {
      result.current.setMode('dark');
    });

    expect(result.current.mode).toBe('dark');
    expect(result.current.isDark).toBe(true);
    expect(localStorage.getItem('theme')).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('renders children with theme baseline', () => {
    const { getByText } = render(
      <MuiThemeProvider defaultMode="light">
        <div>Theme Content</div>
      </MuiThemeProvider>
    );

    expect(getByText('Theme Content')).toBeTruthy();
  });

  it('synchronizes theme mode between multiple independent providers via window event', () => {
    function IslandA() {
      const { mode, setMode } = useThemeMode();
      return (
        <div>
          <span data-testid="mode-a">{mode}</span>
          <button data-testid="btn-dark" onClick={() => setMode('dark')}>
            Dark
          </button>
        </div>
      );
    }

    function IslandB() {
      const { mode } = useThemeMode();
      return <span data-testid="mode-b">{mode}</span>;
    }

    const { getByTestId } = render(
      <div>
        <MuiThemeProvider defaultMode="light">
          <IslandA />
        </MuiThemeProvider>
        <MuiThemeProvider defaultMode="light">
          <IslandB />
        </MuiThemeProvider>
      </div>
    );

    expect(getByTestId('mode-a').textContent).toBe('light');
    expect(getByTestId('mode-b').textContent).toBe('light');

    act(() => {
      getByTestId('btn-dark').click();
    });

    expect(getByTestId('mode-a').textContent).toBe('dark');
    expect(getByTestId('mode-b').textContent).toBe('dark');
  });

  it('synchronizes theme mode on storage event', () => {
    function Consumer() {
      const { mode } = useThemeMode();
      return <span data-testid="mode">{mode}</span>;
    }

    const { getByTestId } = render(
      <MuiThemeProvider defaultMode="light">
        <Consumer />
      </MuiThemeProvider>
    );

    expect(getByTestId('mode').textContent).toBe('light');

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: 'theme',
          newValue: 'dark',
        })
      );
    });

    expect(getByTestId('mode').textContent).toBe('dark');
  });

  it('calls userService.updatePreferences when user is authenticated', async () => {
    vi.spyOn(authService, 'isAuthenticated').mockReturnValue(true);
    const updatePrefSpy = vi.spyOn(userService, 'updatePreferences').mockResolvedValue({
      defaultLanguage: 'javascript',
      theme: 'dark',
      editorFontSize: 14,
      editorTabSize: 2,
    });

    const wrapper = ({ children }: { children: ReactNode }) => (
      <MuiThemeProvider defaultMode="light">{children}</MuiThemeProvider>
    );

    const { result } = renderHook(() => useThemeMode(), { wrapper });

    await act(async () => {
      result.current.setMode('dark');
    });

    expect(updatePrefSpy).toHaveBeenCalledWith({ theme: 'dark' });
  });

  it('does not call userService.updatePreferences when user is signed out', async () => {
    vi.spyOn(authService, 'isAuthenticated').mockReturnValue(false);
    const updatePrefSpy = vi.spyOn(userService, 'updatePreferences');

    const wrapper = ({ children }: { children: ReactNode }) => (
      <MuiThemeProvider defaultMode="light">{children}</MuiThemeProvider>
    );

    const { result } = renderHook(() => useThemeMode(), { wrapper });

    await act(async () => {
      result.current.setMode('dark');
    });

    expect(updatePrefSpy).not.toHaveBeenCalled();
  });

  it('syncs profile preferences on login when user is authenticated', async () => {
    vi.spyOn(authService, 'isAuthenticated').mockReturnValue(true);
    vi.spyOn(userService, 'getPreferences').mockResolvedValue({
      defaultLanguage: 'javascript',
      theme: 'dark',
      editorFontSize: 14,
      editorTabSize: 2,
    });

    function Consumer() {
      const { mode } = useThemeMode();
      return <span data-testid="mode">{mode}</span>;
    }

    const { getByTestId } = render(
      <MuiThemeProvider defaultMode="light">
        <Consumer />
      </MuiThemeProvider>
    );

    await act(async () => {
      window.dispatchEvent(new CustomEvent(AUTH_SIGN_IN_EVENT));
    });

    expect(getByTestId('mode').textContent).toBe('dark');
  });
});
