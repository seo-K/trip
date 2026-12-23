import { describe, expect, it } from 'vitest';
import { resolveAmapCredentials } from '../src/lib/amapCredentials';

const ORIGIN = 'https://example.com';
const storageWith = (value: string | null) => ({
  getItem: (name: string) => (name === 'trip-app:v1:settings' ? value : null),
});
const resolve = (value: string | null, deployedKey = '') =>
  resolveAmapCredentials(storageWith(value), deployedKey, ORIGIN);

const DEPLOYED = { key: 'deployed', security: { serviceHost: `${ORIGIN}/_AMapService` } };

describe('고덕 키 선택', () => {
  it('쩌리바에 저장한 키를 배포용 키보다 먼저 쓴다', () => {
    expect(resolve('{"key":" saved ","securityCode":"code"}', 'deployed')).toEqual({
      key: 'saved',
      security: { securityJsCode: 'code' },
    });
  });

  it.each([null, 'null', '{깨진 값', '{"key":"saved"}', '{"key":1,"securityCode":2}'])(
    '저장된 값이 %s이면 배포용 키를 쓴다',
    (value) => expect(resolve(value, 'deployed')).toEqual(DEPLOYED),
  );

  it('키가 하나도 없으면 null을 돌려준다', () => {
    expect(resolve(null)).toBeNull();
  });

  it('브라우저 저장소를 읽을 수 없어도 멈추지 않는다', () => {
    const blocked = {
      getItem: () => {
        throw new Error('blocked');
      },
    };
    expect(resolveAmapCredentials(blocked, 'deployed', ORIGIN)).toEqual(DEPLOYED);
  });
});
