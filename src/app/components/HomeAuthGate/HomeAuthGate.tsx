import { ThemeProvider } from '@mui/material/styles';
import { useEffect, useState } from 'react';

import AppProvider from '../../../context/AppConfigContext';
import theme, { darkTheme } from '../../../style-library/theme/theme';
import AuthModal from '../AuthModal/AuthModal';

import type { AuthUser } from '../../../services/auth/authService.types';
import type { AppConfig } from '../../../utils/config.types';

interface HomeAuthGateProps {
  isOpen: boolean;
  config?: AppConfig | null;
  user?: AuthUser | null;
}

function isDarkPage() {
  const root = document.documentElement;
  return root.classList.contains('dark') || root.getAttribute('data-theme') === 'dark';
}

// The page marks dark mode on <html> (`dark` class and `data-theme`), see BaseLayout and
// MuiThemeProvider. This follows that mark, so the modal does not need the full MuiThemeProvider.
function useDarkPage() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const update = () => setIsDark(isDarkPage());
    update();

    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });

    return () => observer.disconnect();
  }, []);

  return isDark;
}

// Keeps the auth modal and its providers inside one React island when rendered by Astro.
// The modal uses catalog (MUI) components, so it gets the project theme (light or dark, like
// the page). No CssBaseline: the rest of the home page keeps its own global styles.
export default function HomeAuthGate({ config = null, user = null, isOpen }: HomeAuthGateProps) {
  const isDark = useDarkPage();

  return (
    <AppProvider config={config} user={user}>
      <ThemeProvider theme={isDark ? darkTheme : theme}>
        <AuthModal isOpen={isOpen} />
      </ThemeProvider>
    </AppProvider>
  );
}
