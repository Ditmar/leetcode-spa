/* global document, localStorage, window */
(function () {
  try {
    const cookieMatch = document.cookie.match(/(?:^|;\s*)theme=([^;]*)/);
    const cookieTheme = cookieMatch ? decodeURIComponent(cookieMatch[1]) : null;
    const storedTheme = localStorage.getItem('theme');
    const theme = cookieTheme || storedTheme || 'system';
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = theme === 'dark' || (theme === 'system' && prefersDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.setAttribute('data-theme', 'light');
    }
  } catch {
    // Ignore errors when cookies/localStorage are unavailable
  }
})();
