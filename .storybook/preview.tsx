import '../src/style-library/theme/fonts.css';
import '../src/style-library/theme/colors.css';

import { FC } from 'react';

import ThemeProvider from '../src/style-library/provider/MuiThemeProvider';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  import('../src/mocks/browser')
    .then(({ startMockWorker }) => startMockWorker())
    .catch(() => {
      // Ignore worker startup errors in restricted browser/headless test contexts.
    });
}

const previewDecorator = (Story: FC) => {
  return (
    <ThemeProvider>
      <Story />
    </ThemeProvider>
  );
};

export const decorators = [previewDecorator];
