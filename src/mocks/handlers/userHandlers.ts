import { http, HttpResponse } from 'msw';

import { MOCK_USER_PREFERENCES, MOCK_USER_PROFILE, MOCK_USER_STATS } from '../data';

import type { UpdateProfilePayload, UserPreferences, UserProfile } from '../../types';

let userProfile: UserProfile = { ...MOCK_USER_PROFILE };
let userPreferences: UserPreferences = { ...MOCK_USER_PREFERENCES };

export const userHandlers = [
  http.get('*/api/users/me/stats', () => {
    return HttpResponse.json({ data: MOCK_USER_STATS });
  }),

  http.get('*/api/users/me/preferences', () => {
    return HttpResponse.json({ data: userPreferences });
  }),

  http.put('*/api/users/me/preferences', async ({ request }) => {
    const payload = (await request.json()) as Partial<UserPreferences>;
    userPreferences = {
      ...userPreferences,
      ...payload,
    };
    return HttpResponse.json({ data: userPreferences });
  }),

  http.post('*/api/users/me/avatar', () => {
    const avatarUrl = `https://i.pravatar.cc/150?u=${userProfile.username}&t=${Date.now()}`;
    userProfile = { ...userProfile, avatarUrl };
    return HttpResponse.json({ data: { avatarUrl } });
  }),

  http.get('*/api/users/me', () => {
    return HttpResponse.json({ data: userProfile });
  }),

  http.put('*/api/users/me', async ({ request }) => {
    const payload = (await request.json()) as UpdateProfilePayload;
    userProfile = {
      ...userProfile,
      ...payload,
    };
    return HttpResponse.json({ data: userProfile });
  }),

  http.delete('*/api/users/me', () => {
    return new HttpResponse(null, { status: 204 });
  }),

  http.get('*/api/users/:id', ({ params }) => {
    if (params.id !== userProfile.id) {
      return HttpResponse.json(
        { code: 'USER_NOT_FOUND', message: 'User not found' },
        { status: 404 }
      );
    }

    return HttpResponse.json({ data: userProfile });
  }),
];
