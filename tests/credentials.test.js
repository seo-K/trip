import { describe, expect, it } from 'vitest';
import { resolveAmapCredentials } from '../src/amap/credentials.js';

const origin = 'https://example.com';
const DEPLOYED = {
  key: 'deployed',
  security: { serviceHost: `${origin}/_AMapService` },
  source: 'deployed',
};
const resolve = (options) => resolveAmapCredentials({ origin, ...options });

describe('고덕 키 선택', () => {
  const saved = { key: ' saved ', securityCode: 'code' };

  it('배포에 넣은 키를 브라우저에 저장된 키보다 먼저 쓴다', () => {
    expect(resolve({ saved, deployedKey: 'deployed' })).toEqual(DEPLOYED);
  });

  it('배포에 키가 없으면 브라우저에 저장된 키를 쓴다', () => {
    expect(resolve({ saved, deployedKey: '' })).toEqual({
      key: 'saved',
      security: { securityJsCode: 'code' },
      source: 'saved',
    });
  });

  it('로컬 개발에서는 .env 키를 가장 먼저 쓴다', () => {
    const env = { key: 'e', securityCode: 'e' };
    expect(resolve({ saved, env, deployedKey: 'deployed' }).source).toBe('env');
  });

  it.each([null, {}, { key: 'saved' }, { key: 1, securityCode: 2 }])(
    '쓸 수 있는 키가 없으면 null을 돌려준다 (저장된 값 %j)',
    (broken) => expect(resolve({ saved: broken, deployedKey: '' })).toBeNull(),
  );
});
