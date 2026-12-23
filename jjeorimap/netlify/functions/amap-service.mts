import type { Config } from '@netlify/functions';

const PREFIX = '/_AMapService';

/** 고덕 문서의 프록시 규칙입니다. https://lbs.amap.com/api/javascript-api-v2/guide/abc/jscode */
function upstreamFor(path: string): string {
  if (path.startsWith('/v4/map/styles')) return 'https://webapi.amap.com';
  if (path.startsWith('/v3/vectormap')) return 'https://fmap01.amap.com';
  return 'https://restapi.amap.com';
}

/** 보안 키를 브라우저에 내려보내지 않고 서버에서 붙여 고덕으로 전달합니다. */
export default async function amapService(request: Request): Promise<Response> {
  const key = process.env.AMAP_KEY;
  const securityCode = process.env.AMAP_SECURITY_CODE;
  if (!key || !securityCode) return new Response('AMap keys are not configured', { status: 503 });

  const { pathname, searchParams } = new URL(request.url);
  // 다른 사람의 키로 이 프록시를 쓰지 못하게 합니다.
  const requestKey = searchParams.get('key');
  if (requestKey !== null && requestKey !== key) return new Response('Forbidden', { status: 403 });

  const path = pathname.slice(PREFIX.length);
  const target = new URL(upstreamFor(path));
  target.pathname = path;
  searchParams.set('jscode', securityCode);
  target.search = searchParams.toString();

  try {
    const upstream = await fetch(target, { signal: AbortSignal.timeout(8000) });
    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        'content-type': upstream.headers.get('content-type') ?? 'application/octet-stream',
        'cache-control': 'no-store',
      },
    });
  } catch {
    // 오류 내용에는 보안 키가 담긴 주소가 섞일 수 있어 내보내지 않습니다.
    return new Response('AMap request failed', { status: 502 });
  }
}

// Netlify가 배포할 때 코드를 실행하지 않고 읽으므로 path에 변수를 쓰지 않습니다.
export const config: Config = { path: '/_AMapService/*', method: 'GET' };
