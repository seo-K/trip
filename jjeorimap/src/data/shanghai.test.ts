import { describe, expect, it } from 'vitest';
import { amapDirectionsUrl } from '../lib/amap';
import { toMapCoord } from '../lib/coords';
import { parsePlaceId, placeHref } from '../lib/route';
import { shanghai } from './shanghai';

describe('상하이 장소 데이터', () => {
  it('id가 겹치지 않고 주소 링크로 되돌릴 수 있다', () => {
    const ids = shanghai.places.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    ids.forEach((id) => expect(parsePlaceId(placeHref(id))).toBe(id));
  });

  it.each(shanghai.places)('$name 좌표가 저장한 지도 범위 안에 있다', ({ coord, category }) => {
    const [lng, lat] = toMapCoord(coord);
    const [west, south, east, north] =
      category === 'suburb' ? [121.03, 31.095, 121.075, 31.125] : [121.4, 31.175, 121.53, 31.27];
    expect(lng).toBeGreaterThan(west!);
    expect(lng).toBeLessThan(east!);
    expect(lat).toBeGreaterThan(south!);
    expect(lat).toBeLessThan(north!);
  });
});

describe('고덕 길찾기 링크', () => {
  it('저장된 고덕 좌표를 변환 없이 목적지로 넘긴다', () => {
    const url = new URL(amapDirectionsUrl({ coord: [121.43835, 31.20439], nameZh: '武康大楼' }));
    expect(url.searchParams.get('to')).toBe('121.43835,31.20439,武康大楼');
    expect(url.searchParams.get('callnative')).toBe('1');
  });
});
