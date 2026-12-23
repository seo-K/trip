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
  it('설정 화면에 저장한 키를 가장 먼저 쓴다', () => {
    const saved = { key: ' saved ', securityCode: 'code' };
    expect(resolve({ saved, env: { key: 'e', securityCode: 'e' }, deployedKey: 'deployed' })).toEqual({
      key: 'saved',
      security: { securityJsCode: 'code' },
      source: 'saved',
    });
  });

  it.each([null, {}, { key: 'saved' }, { key: 1, securityCode: 2 }])(
    '저장된 값이 %j이면 배포에 넣은 키를 쓴다',
    (saved) => expect(resolve({ saved, deployedKey: 'deployed' })).toEqual(DEPLOYED),
  );

  it('키가 하나도 없으면 null을 돌려준다', () => {
    expect(resolve({ saved: null, deployedKey: '' })).toBeNull();
  });
});
