import { cpp } from '@codemirror/lang-cpp';
import { java } from '@codemirror/lang-java';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';

import type { SupportedLanguage } from './shared';
import type { Extension } from '@codemirror/state';

export const LANGUAGE_EXTENSIONS: Record<SupportedLanguage, () => Extension> = {
  javascript: () => javascript(),
  python: () => python(),
  java: () => java(),
  cpp: () => cpp(),
};
