import { ThemeProvider } from '@mui/material/styles';

import AppProvider from '../../../context/AppConfigContext';
import theme from '../../../style-library/theme/theme';
import AuthModal from '../AuthModal/AuthModal';

import type { AuthUser } from '../../../services/auth/authService.types';
import type { AppConfig } from '../../../utils/config.types';

interface HomeAuthGateProps {
  isOpen: boolean;
  config?: AppConfig | null;
  user?: AuthUser | null;
}

// Keeps the auth modal and its providers inside one React island when rendered by Astro.
// The modal uses catalog (MUI) components, so it gets the project theme. No CssBaseline:
// the rest of the home page keeps its own global styles.
export default function HomeAuthGate({ config = null, user = null, isOpen }: HomeAuthGateProps) {
  return (
    <AppProvider config={config} user={user}>
      <ThemeProvider theme={theme}>
        <AuthModal isOpen={isOpen} />
      </ThemeProvider>
    </AppProvider>
  );
}
