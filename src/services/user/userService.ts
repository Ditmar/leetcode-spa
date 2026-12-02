import { apiClient } from '../api/apiClient';

import type {
  DeleteAccountPayload,
  SupportedLanguage,
  UpdateProfilePayload,
  UploadAvatarResponse,
  UserPreferences,
  UserProfile,
  UserStats,
} from './userService.types';
import type { ApiError, RequestConfig } from '../api/apiClient.types';

const MAX_DISPLAY_NAME_LENGTH = 50;
const MAX_BIO_LENGTH = 256;
const MAX_AVATAR_SIZE_BYTES = 2 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const AVATAR_FILE_NAME = 'avatar';
const DAYS_IN_YEAR = 365;
const MIN_PASSWORD_LENGTH = 6;
const ALLOWED_LANGUAGES: SupportedLanguage[] = ['javascript', 'python', 'java', 'cpp'];

const DEFAULT_PREFERENCES: UserPreferences = {
  defaultLanguage: 'javascript',
  theme: 'system',
  editorFontSize: 14,
  editorTabSize: 2,
};

const createValidationError = (message: string): ApiError => ({
  status: 400,
  code: 'VALIDATION_ERROR',
  message,
});

const formatDateUtc = (date: Date): string => {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const toUtcDateKey = (rawDate: string): string => {
  if (/^\d{4}-\d{2}-\d{2}/.test(rawDate)) {
    return rawDate.slice(0, 10);
  }
  const parsed = new Date(rawDate);
  return Number.isNaN(parsed.getTime()) ? rawDate : formatDateUtc(parsed);
};

const normalizeHeatmap = (stats: UserStats): UserStats => {
  const heatmapByDate = new Map<string, number>();
  (stats.submissionHeatmap ?? []).forEach((day: { date: string; count: number }) => {
    const dateKey = toUtcDateKey(day.date);
    heatmapByDate.set(dateKey, (heatmapByDate.get(dateKey) ?? 0) + day.count);
  });

  const now = new Date();
  const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const normalizedHeatmap = Array.from({ length: DAYS_IN_YEAR }, (_, index) => {
    const date = new Date(todayUtc);
    date.setUTCDate(todayUtc.getUTCDate() - (DAYS_IN_YEAR - 1 - index));
    const dateKey = formatDateUtc(date);
    return {
      date: dateKey,
      count: heatmapByDate.get(dateKey) ?? 0,
    };
  });

  return { ...stats, submissionHeatmap: normalizedHeatmap };
};

// Service functions
export const userService = {
  // `config`: server-side only, e.g. `getServerAuthConfig(Astro.cookies)` (SPA-003).
  getProfile: async (userId?: string, config?: RequestConfig): Promise<UserProfile> => {
    const path = userId ? `/users/${userId}` : '/users/me';
    const response = await apiClient.get<UserProfile>(path, config);
    return response.data;
  },

  getStats: async (config?: RequestConfig): Promise<UserStats> => {
    const response = await apiClient.get<UserStats>('/users/me/stats', config);
    return normalizeHeatmap(response.data);
  },

  getPreferences: async (config?: RequestConfig): Promise<UserPreferences> => {
    const response = await apiClient.get<Partial<UserPreferences>>('/users/me/preferences', config);

    return {
      ...DEFAULT_PREFERENCES,
      ...response.data,
    };
  },

  updateProfile: async (payload: UpdateProfilePayload): Promise<UserProfile> => {
    if (!payload || Object.keys(payload).length === 0) {
      throw createValidationError('Payload cannot be empty.');
    }

    if (payload.displayName !== undefined && payload.displayName.length > MAX_DISPLAY_NAME_LENGTH) {
      throw createValidationError(
        `Display name cannot exceed ${MAX_DISPLAY_NAME_LENGTH} characters.`
      );
    }

    if (payload.bio && payload.bio.length > MAX_BIO_LENGTH) {
      throw createValidationError(`Bio cannot exceed ${MAX_BIO_LENGTH} characters.`);
    }

    const response = await apiClient.put<UserProfile>('/users/me', payload);
    return response.data;
  },

  updatePreferences: async (payload: Partial<UserPreferences>): Promise<UserPreferences> => {
    if (!payload || Object.keys(payload).length === 0) {
      throw createValidationError('Payload cannot be empty.');
    }

    if (
      payload.defaultLanguage !== undefined &&
      !ALLOWED_LANGUAGES.includes(payload.defaultLanguage)
    ) {
      throw createValidationError('Invalid language selection.');
    }

    if (
      payload.editorFontSize !== undefined &&
      (payload.editorFontSize < 12 || payload.editorFontSize > 24)
    ) {
      throw createValidationError(`Font size must be between 12 and 24.`);
    }

    if (payload.theme !== undefined && !['light', 'dark', 'system'].includes(payload.theme)) {
      throw createValidationError('Invalid theme selection.');
    }

    if (
      payload.editorTabSize !== undefined &&
      payload.editorTabSize !== 2 &&
      payload.editorTabSize !== 4
    ) {
      throw createValidationError('Tab size must be either 2 or 4.');
    }

    const response = await apiClient.put<UserPreferences>('/users/me/preferences', payload);
    return response.data;
  },

  uploadAvatar: async (file: File): Promise<{ avatarUrl: string }> => {
    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      throw createValidationError('Invalid image format. Only JPEG, PNG, and WEBP are allowed.');
    }
    if (file.size > MAX_AVATAR_SIZE_BYTES) {
      throw createValidationError('Image size exceeds the maximum limit of 2MB.');
    }

    const formData = new FormData();
    formData.append(AVATAR_FILE_NAME, file);
    const response = await apiClient.post<UploadAvatarResponse>('/users/me/avatar', formData);

    return { avatarUrl: response.data.avatarUrl };
  },

  deleteAccount: async (payload: DeleteAccountPayload): Promise<void> => {
    if (!payload || !payload.confirmationPassword || !payload.confirmationPassword.trim()) {
      throw createValidationError('Confirmation password is required for account deletion.');
    }

    if (payload.confirmationPassword.trim().length < MIN_PASSWORD_LENGTH) {
      throw createValidationError(
        `Confirmation password must be at least ${MIN_PASSWORD_LENGTH} characters long.`
      );
    }

    await apiClient.delete('/users/me', undefined, {
      confirmationPassword: payload.confirmationPassword,
    });
  },
};
