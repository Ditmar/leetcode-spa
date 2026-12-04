import type { SupportedLanguage, UserPreferences } from '../../types/user';

export { ALLOWED_LANGUAGES } from '../../constants/languages';
export type { SupportedLanguage, UserPreferences };

export type EditorPreferences = Pick<
  UserPreferences,
  'defaultLanguage' | 'editorFontSize' | 'editorTabSize'
>;

export const LANGUAGE_LABELS: Record<SupportedLanguage, string> = {
  javascript: 'JavaScript',
  python: 'Python',
  java: 'Java',
  cpp: 'C++',
};
