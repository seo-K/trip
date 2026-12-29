import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

let amapService;

const call = (path, headers) =>
  amapService(new Request(`https://example.com/_AMapService${path}`, { headers }));

describe('고덕 보안 키 프록시', () => {
  const upstream = vi.fn();

  beforeEach(async () => {
    // 연결 실패 기억이 다른 테스트로 이어지지 않게 새로 불러온다.
    vi.resetModules();
    ({ default: amapService } = await import('../netlify/functions/amap-service.mjs'));
    vi.stubEnv('AMAP_KEY', 'public-key');
    vi.stubEnv('AMAP_SECURITY_CODE', 'secret-code');
    vi.stubGlobal('fetch', upstream.mockImplementation(async () => new Response('{}')));
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    upstream.mockReset();
  });

  it.each([
    ['/v4/map/styles', 'webapi.amap.com'],
    ['/v3/vectormap', 'fmap01.amap.com'],
    ['/v3/place/text', 'restapi.amap.com'],
  ])('%s 요청에 보안 키를 붙여 %s로 보낸다', async (path, host) => {
    await call(`${path}?key=public-key&jscode=fake`);
    const target = new URL(String(upstream.mock.calls[0]?.[0]));
    expect(target.host + target.pathname).toBe(host + path);
    expect(target.searchParams.getAll('jscode')).toEqual(['secret-code']);
  });

  it('경로를 바꿔도 고덕 밖으로 요청하지 않는다', async () => {
    await call('//evil.example/a');
    expect(new URL(String(upstream.mock.calls[0]?.[0])).host).toBe('restapi.amap.com');
  });

  it('고덕이 도메인을 확인할 수 있게 Referer를 전달한다', async () => {
    await call('/v3/place/text', { referer: 'https://example.com/' });
    expect(upstream.mock.calls[0]?.[1].headers).toEqual({ referer: 'https://example.com/' });
  });

  it('고덕 응답에 담긴 보안 키를 지운다', async () => {
    upstream.mockResolvedValue(Response.json({ status: '0', sec_code: 'secret-code' }));
    expect(await (await call('/v3/place/text')).json()).toEqual({ status: '0', sec_code: '' });
  });

  it('다른 키로 온 요청은 막는다', async () => {
    expect((await call('/v3/place/text?key=other')).status).toBe(403);
    expect(upstream).not.toHaveBeenCalled();
  });

  it('키가 설정되지 않으면 503을 돌려준다', async () => {
    vi.stubEnv('AMAP_SECURITY_CODE', '');
    expect((await call('/v3/place/text')).status).toBe(503);
  });

  it('실패 응답에 보안 키를 담지 않는다', async () => {
    upstream.mockRejectedValue(new Error('failed: jscode=secret-code'));
    const response = await call('/v3/place/text');
    expect(response.status).toBe(502);
    expect(await response.text()).not.toContain('secret-code');
  });

  describe('서버가 고덕에 연결하지 못할 때', () => {
    const isAmap = (url) => new URL(String(url)).host.endsWith('amap.com');

    beforeEach(() => {
      upstream.mockImplementation(async (url) => {
        if (isAmap(url)) throw new Error('timeout');
        return Response.json({ info: 'OK' });
      });
    });

    it('보안 키 없이 다른 서버로 넘긴다', async () => {
      const response = await call('/v3/place/text?key=public-key', { referer: 'https://example.com/' });
      expect(await response.json()).toEqual({ info: 'OK' });
      expect(response.headers.get('x-amap-hop')).toBe('1');
      const [url, options] = upstream.mock.calls[1];
      expect(String(url)).toBe('https://example.com/_AMapService/v3/place/text?key=public-key');
      expect(options.headers).toEqual({ referer: 'https://example.com/', 'x-amap-hop': '1' });
    });

    it('다음 요청은 고덕을 기다리지 않고 바로 넘긴다', async () => {
      await call('/v3/place/text');
      upstream.mockClear();
      await call('/v3/place/text');
      expect(upstream.mock.calls.map(([url]) => isAmap(url))).toEqual([false]);
    });

    it('두 번 넘긴 뒤에는 더 넘기지 않고 502를 돌려준다', async () => {
      const response = await call('/v3/place/text', { 'x-amap-hop': '2' });
      expect(response.status).toBe(502);
      expect(upstream).toHaveBeenCalledTimes(1);
    });
  });
});
