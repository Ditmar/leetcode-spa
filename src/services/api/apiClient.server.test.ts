// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.resetModules();
});
describe('server API URL normalization', () => {
  it.each(['http://127.0.0.1:3211', 'http://127.0.0.1:3211/api', 'http://127.0.0.1:3211/api/'])(
    'adds exactly one /api prefix to %s',
    async (origin) => {
      vi.stubEnv('API_BASE_URL', origin);
      const fetch = vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify({ data: { id: 'fixture' } }), { status: 200 })
        );
      vi.stubGlobal('fetch', fetch);
      const { apiClient } = await import('./apiClient');
      await apiClient.get('/problems/fixture');
      expect(fetch).toHaveBeenCalledWith(
        'http://127.0.0.1:3211/api/problems/fixture',
        expect.anything()
      );
    }
  );
});
