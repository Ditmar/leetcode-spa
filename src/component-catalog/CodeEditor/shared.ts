import type { SupportedLanguage, UserPreferences } from '../../services/user/userService.types';

export { ALLOWED_LANGUAGES } from '../../services/submissions/submissionsService.constants';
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
