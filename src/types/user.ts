import type { UserRole } from './auth';
import type { IsoDateTimeString, UUID } from './common';
import type { AllowedLanguage, Submission } from './submission';

export type RecentSubmission = Pick<
  Submission,
  'id' | 'problemId' | 'problemTitle' | 'status' | 'submittedAt'
>;

export interface UserStatsSummary {
  totalSolved: number;
  acceptanceRate: number;
}

export interface Badge {
  id: UUID;
  name: string;
  iconUrl: string;
  earnedAt: IsoDateTimeString;
}

export interface UserProfile {
  id: UUID;
  username: string;
  email: string;
  displayName?: string;
  bio?: string;
  avatarUrl?: string;
  joinedAt: IsoDateTimeString;
  role: UserRole;
  badges: Badge[];
  stats: UserStatsSummary;
}

export interface HeatmapEntry {
  date: string; // YYYY-MM-DD
  count: number;
}

export interface UserStats {
  totalSolved: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  acceptanceRate: number;
  currentStreak: number;
  maxStreak: number;
  submissionHeatmap: HeatmapEntry[];
  recentSubmissions: RecentSubmission[];
}

export type UserTheme = 'light' | 'dark' | 'system';

export interface UserPreferences {
  defaultLanguage: AllowedLanguage;
  theme: UserTheme;
  editorFontSize: number; // 12-24, default 14
  editorTabSize: 2 | 4;
}

export interface UpdateProfilePayload {
  displayName?: string;
  bio?: string;
}

export interface DeleteAccountPayload {
  confirmationPassword: string;
}

export interface UploadAvatarResponse {
  avatarUrl: string;
}
