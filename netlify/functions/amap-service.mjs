const PREFIX = '/_AMapService';
const HOP_HEADER = 'x-amap-hop';
const HOP_LIMIT = 2;
const UPSTREAM_TIMEOUT_MS = 2500;
const HOP_TIMEOUT_MS = 9000;
const BLOCKED_MS = 60_000;

/**
 * Netlify 서버 중 일부는 고덕에 전혀 연결하지 못합니다. 같은 서버에서 다시 시도해도 소용없어
 * 자기 주소로 요청을 넘깁니다. 이 서버는 응답을 기다리느라 바쁘므로 다른 서버가 받습니다.
 */
let blockedUntil = 0;

/** 고덕 문서의 프록시 규칙입니다. https://lbs.amap.com/api/javascript-api-v2/guide/abc/jscode */
function upstreamFor(path) {
  if (path.startsWith('/v4/map/styles')) return 'https://webapi.amap.com';
  if (path.startsWith('/v3/vectormap')) return 'https://fmap01.amap.com';
  return 'https://restapi.amap.com';
}

/** 고덕 오류 응답에는 요청에 쓴 보안 키가 들어올 수 있어 지웁니다. */
async function withoutSecret(response, secret) {
  const isText = /json|text|javascript/.test(response.headers.get('content-type') ?? '');
  return isText ? (await response.text()).replaceAll(secret, '') : response.body;
}

/** 이 서버가 고덕에 연결하지 못하면 null을 돌려줍니다. 더 넘길 수 없으면 오류를 던집니다. */
async function fetchUpstream(target, headers, canHop) {
  if (canHop && Date.now() < blockedUntil) return null;
  try {
    const response = await fetch(target, { headers, signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) });
    blockedUntil = 0;
    return response;
  } catch (error) {
    blockedUntil = Date.now() + BLOCKED_MS;
    if (canHop) return null;
    throw error;
  }
}

/** 주소에는 보안 키가 없습니다. 받는 서버가 직접 붙입니다. */
async function passToAnotherServer(url, headers, hop) {
  const response = await fetch(url, {
    headers: { ...headers, [HOP_HEADER]: String(hop + 1) },
    signal: AbortSignal.timeout(HOP_TIMEOUT_MS),
  });
  return new Response(response.body, {
    status: response.status,
    headers: {
      'content-type': response.headers.get('content-type') ?? 'application/octet-stream',
      'cache-control': 'no-store',
      // 몇 번 넘겨 성공했는지 개발자 도구에서 확인할 수 있게 남깁니다.
      [HOP_HEADER]: response.headers.get(HOP_HEADER) ?? String(hop + 1),
    },
  });
}

/** 보안 키를 브라우저에 내려보내지 않고 서버에서 붙여 고덕으로 전달합니다. */
export default async function amapService(request) {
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

  // 고덕은 Referer로 키에 허용된 도메인인지 확인합니다.
  const referer = request.headers.get('referer');
  const headers = referer ? { referer } : {};
  const hop = Number(request.headers.get(HOP_HEADER)) || 0;
  const canHop = hop < HOP_LIMIT;

  try {
    const upstream = await fetchUpstream(target, headers, canHop);
    if (!upstream) return await passToAnotherServer(request.url, headers, hop);
    return new Response(await withoutSecret(upstream, securityCode), {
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
export const config = { path: '/_AMapService/*', method: 'GET' };
