import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('./auth', () => ({ auth: { token: async () => 'tok' } }));
vi.mock('./config', () => ({ config: { apiBaseUrl: 'http://gw' } }));

const { api, ApiError } = await import('./api');

function reply(status: number, body: unknown) {
  return vi.fn(async (_url: string, _init?: RequestInit) => new Response(JSON.stringify(body), { status }));
}

afterEach(() => vi.unstubAllGlobals());

describe('api', () => {
  it('trả data và gửi Bearer token tới gateway', async () => {
    const fetchMock = reply(200, { success: true, data: { a: 1 }, message: 'ok', code: null });
    vi.stubGlobal('fetch', fetchMock);

    await expect(api.get('/api/v1/x/me')).resolves.toEqual({ a: 1 });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://gw/api/v1/x/me');
    expect((init?.headers as Record<string, string>).Authorization).toBe('Bearer tok');
  });

  it('lỗi theo vỏ chung → ApiError mang mã lỗi', async () => {
    vi.stubGlobal('fetch', reply(403, { success: false, data: null, message: 'Cấm', code: 'SYS_403_FORBIDDEN' }));

    const error = await api.get('/x').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 403, code: 'SYS_403_FORBIDDEN', message: 'Cấm' });
  });

  it('response không phải JSON (502 từ gateway) → ApiError HTTP_502', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('Bad Gateway', { status: 502 })));

    await expect(api.get('/x')).rejects.toMatchObject({ status: 502, code: 'HTTP_502' });
  });
});
