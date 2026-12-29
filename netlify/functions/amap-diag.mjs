// 임시 진단용입니다. 병합 전에 삭제합니다. 키를 쓰지 않습니다.
import dns from 'node:dns/promises';
import net from 'node:net';
import tls from 'node:tls';
import os from 'node:os';

const HOST = 'restapi.amap.com';
const instance = Math.random().toString(36).slice(2, 8);
let calls = 0;

function probe(ip, secure) {
  return new Promise((resolve) => {
    const start = Date.now();
    const socket = secure
      ? tls.connect({ host: ip, port: 443, servername: HOST })
      : net.connect({ host: ip, port: 443 });
    const finish = (result) => {
      socket.destroy();
      resolve(`${result} ${Date.now() - start}ms`);
    };
    socket.setTimeout(3000, () => finish('timeout'));
    socket.once(secure ? 'secureConnect' : 'connect', () => finish('ok'));
    socket.once('error', (error) => finish(error.code ?? 'error'));
  });
}

async function viaFetch() {
  const start = Date.now();
  try {
    const response = await fetch(`https://${HOST}/`, { signal: AbortSignal.timeout(4000) });
    return `${response.status} ${Date.now() - start}ms`;
  } catch (error) {
    return `${error.name}/${error.cause?.code ?? ''} ${Date.now() - start}ms`;
  }
}

export default async function amapDiag() {
  calls += 1;
  const [v4, v6, lookup] = await Promise.all([
    dns.resolve4(HOST).catch((error) => error.code),
    dns.resolve6(HOST).catch((error) => error.code),
    dns.lookup(HOST, { all: true }).catch((error) => error.code),
  ]);
  const ips = [...new Set([...(Array.isArray(v4) ? v4 : []), ...(Array.isArray(lookup) ? lookup.map((item) => item.address) : [])])];
  const [fetched, ...probes] = await Promise.all([
    viaFetch(),
    ...ips.map(async (ip) => [ip, await probe(ip, false), await probe(ip, true)]),
  ]);
  return Response.json({ instance, calls, region: process.env.AWS_REGION, node: process.version, host: os.hostname().length, v4, v6, lookup, fetched, probes }, { headers: { 'cache-control': 'no-store' } });
}

export const config = { path: '/_diag', method: 'GET' };
