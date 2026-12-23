import type { Place } from '../types/place';

/**
 * 고덕 길찾기 링크입니다. API 키가 필요 없습니다.
 * 출발지를 비우면 휴대폰의 현재 위치를 씁니다.
 * https://lbs.amap.com/api/uri-api/guide/travel/route
 */
export function amapDirectionsUrl({ coord, nameZh }: Pick<Place, 'coord' | 'nameZh'>): string {
  // 이름의 쉼표는 구분자로 읽히므로 제거합니다.
  const name = nameZh.replaceAll(',', ' ');
  const params = new URLSearchParams({
    to: `${coord[0]},${coord[1]},${name}`,
    mode: 'car',
    coordinate: 'gaode',
    src: 'jjeorimap',
    callnative: '1',
  });
  return `https://uri.amap.com/navigation?${params}`;
}
