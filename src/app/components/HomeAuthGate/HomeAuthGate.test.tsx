import { useTheme } from '@mui/material/styles';
import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import HomeAuthGate from './HomeAuthGate';

import type { ReactNode } from 'react';

vi.mock('../../../context/AppConfigContext', () => ({
  default: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

// The modal itself is tested in AuthModal.test.tsx. Here only the theme that it receives matters.
vi.mock('../AuthModal/AuthModal', () => ({
  default: function ThemeProbe() {
    const { palette } = useTheme();
    return <p data-testid="theme-mode">{palette.mode}</p>;
  },
}));

function setPageMode(mode: 'light' | 'dark') {
  const root = document.documentElement;
  root.classList.toggle('dark', mode === 'dark');
  root.setAttribute('data-theme', mode);
}

describe('HomeAuthGate theme', () => {
  afterEach(() => {
    document.documentElement.classList.remove('dark');
    document.documentElement.removeAttribute('data-theme');
  });

  it('gives the modal the light theme when the page is light', () => {
    setPageMode('light');
    render(<HomeAuthGate isOpen />);

    expect(screen.getByTestId('theme-mode').textContent).toBe('light');
  });

  it('gives the modal the dark theme when the page is dark', () => {
    setPageMode('dark');
    render(<HomeAuthGate isOpen />);

    expect(screen.getByTestId('theme-mode').textContent).toBe('dark');
  });

  it('follows the page when the mode changes while the modal is open', async () => {
    setPageMode('light');
    render(<HomeAuthGate isOpen />);

    await act(async () => {
      setPageMode('dark');
    });
    expect(screen.getByTestId('theme-mode').textContent).toBe('dark');

    await act(async () => {
      setPageMode('light');
    });
    expect(screen.getByTestId('theme-mode').textContent).toBe('light');
  });
});
