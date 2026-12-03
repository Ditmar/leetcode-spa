import { NavigationMenu } from '../../../component-catalog/NavigationMenu/NavigationMenu';
import { signOut, useAuth } from '../../../services/auth/useAuth';
import ClientOnlyMuiProvider from '../../../style-library/ClientOnlyMuiProvider';
import { getConfig } from '../../../utils/config';

import UserMenu from './UserMenu';

import type { NavSection } from '../../../component-catalog/NavigationMenu/NavigationMenu.types';
import type { AuthUser } from '../../../services/auth/authService.types';

function buildNavSections(): NavSection[] {
  const configuration = getConfig();

  const navigationStructure: NavSection[] = [
    {
      id: 'main-menu',
      items: configuration.navShell.map((navItem) => ({
        id: navItem.id,
        label: navItem.label,
        href: navItem.href,
      })),
    },
  ];
  return navigationStructure;
}

export async function handleSignOut(reloadPage: () => void = () => window.location.reload()) {
  await signOut();
  reloadPage();
}

export interface NavShellProps {
  children?: React.ReactNode;
  /** Route highlighted as active in the navigation bar. Falls back to the browser location. */
  currentPath?: string;
  /** Signed-in user, read on the server. Null or undefined means signed out. */
  user?: AuthUser | null;
}

export default function NavShell({ children, currentPath, user = null }: NavShellProps) {
  const { user: currentUser } = useAuth(user);

  const resolvedPath =
    currentPath ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
  const navigationStructure = buildNavSections();
  return (
    <ClientOnlyMuiProvider>
      <NavigationMenu
        navSections={navigationStructure}
        currentPath={resolvedPath}
        size="medium"
        variant="primary"
        rightContent={<UserMenu user={currentUser} onSignOut={handleSignOut} />}
      />
      {children}
    </ClientOnlyMuiProvider>
  );
}
