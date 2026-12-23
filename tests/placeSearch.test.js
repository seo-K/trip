import { describe, expect, it } from 'vitest';
import { matchKnownPlace, searchKnownPlaces } from '../src/data/placeSearch.js';

const first = (text, cityId) => searchKnownPlaces(text, cityId)[0]?.nameLocal;

describe('한국어 장소 검색', () => {
  it.each([
    ['예원', '豫园'],
    ['상하이 예원', '豫园'],
    ['위위안', '豫园'],
    ['豫园', '豫园'],
    ['우캉멘션', '武康大楼'],
    ['표돌천', '趵突泉景区'],
    ['지난 대명호', '大明湖景区'],
    ['하트거리', '融汇济南老商埠'],
    ['태산', '泰山风景名胜区天外村售票处'],
    ['칭다오 맥주박물관', '青岛啤酒博物馆'],
    ['Mix mall', '青岛万象城'],
    ['소피아 성당', '圣·索菲亚教堂'],
    ['지난공항', '济南遥墙国际机场'],
    ['푸동공항', '上海浦东国际机场'],
  ])('%s → %s', (text, nameLocal) => expect(first(text)).toBe(nameLocal));

  it('보고 있는 도시의 장소를 먼저 보여준다', () => {
    expect(first('라오', 'harbin')).toBe('中华巴洛克历史文化街区');
    expect(first('라오', 'jinan')).toBe('融汇济南老商埠');
  });

  it('한 글자나 없는 이름은 찾지 않는다', () => {
    expect(searchKnownPlaces('예')).toEqual([]);
    expect(searchKnownPlaces('없는 장소')).toEqual([]);
    expect(searchKnownPlaces('')).toEqual([]);
  });
});

describe('이름만 적은 장소의 위치 찾기', () => {
  it('이름이 같으면 좌표와 중국어 이름을 돌려준다', () => {
    expect(matchKnownPlace('예원(豫园)', 'shanghai')).toMatchObject({
      placeId: 'yu-garden',
      nameLocal: '豫园',
      lng: expect.any(Number),
    });
  });

  it('비슷하기만 하거나 다른 도시의 장소면 고르지 않는다', () => {
    expect(matchKnownPlace('예원 근처 카페', 'shanghai')).toBeNull();
    expect(matchKnownPlace('예원', 'jinan')).toBeNull();
    expect(matchKnownPlace('', 'shanghai')).toBeNull();
    expect(matchKnownPlace(undefined, null)).toBeNull();
  });
});
