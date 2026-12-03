import { createContext, useContext } from 'react';

import type { AppConfig } from '../utils/config.types';
import type { ReactNode } from 'react';

interface AppConfigContextValue {
  config: AppConfig | null;
}

interface AppProviderProps {
  children: ReactNode;
  config?: AppConfig | null;
}

const AppConfigContext = createContext<AppConfigContextValue>({
  config: null,
});

export function useAppConfig() {
  return useContext(AppConfigContext);
}

export default function AppProvider({ children, config = null }: AppProviderProps) {
  return <AppConfigContext.Provider value={{ config }}>{children}</AppConfigContext.Provider>;
}
