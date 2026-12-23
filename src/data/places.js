/**
 * 추천 장소. 좌표는 OpenStreetMap 위치를 고덕 기준(GCJ-02)으로 변환한 값이다.
 *
 * @typedef {Object} Place
 * @property {string} id
 * @property {string} cityId
 * @property {string} name
 * @property {string} nameLocal
 * @property {string} address      중국어 주소
 * @property {number} lng
 * @property {number} lat
 * @property {string} description
 * @property {string} metro
 * @property {boolean} [isSuburb]  시내에서 멀다. 전체 보기 배율을 정할 때 뺀다.
 */

/** @type {Place[]} */
export const PLACES = [
  {
    id: 'wukang-mansion',
    cityId: 'shanghai',
    name: '우캉맨션',
    nameLocal: '武康大楼',
    address: '上海市徐汇区淮海中路1850号',
    lng: 121.43835,
    lat: 31.20439,
    description: '길모퉁이에 뱃머리처럼 서 있는 유럽풍 아파트입니다. 주민이 사는 건물이라 바깥에서 봅니다.',
    metro: '10·11호선 交通大学(자오퉁대학)역',
  },
  {
    id: 'the-bund',
    cityId: 'shanghai',
    name: '와이탄',
    nameLocal: '外滩',
    address: '上海市黄浦区中山东一路',
    lng: 121.49004,
    lat: 31.23735,
    description: '황푸강 건너 푸둥의 고층 건물을 바라보는 강변 산책로입니다.',
    metro: '2·10호선 南京东路(난징동루)역',
  },
  {
    id: 'nanjing-east-road',
    cityId: 'shanghai',
    name: '난징동루',
    nameLocal: '南京路步行街',
    address: '上海市黄浦区南京东路',
    lng: 121.48481,
    lat: 31.23807,
    description: '인민광장에서 와이탄 방향으로 이어지는 보행자 쇼핑 거리입니다. 핀은 와이탄과 가까운 동쪽 입구입니다.',
    metro: '2·10호선 南京东路(난징동루)역',
  },
  {
    id: 'shen-da-cheng',
    cityId: 'shanghai',
    name: '션다청',
    nameLocal: '沈大成（南京东路店）',
    address: '上海市黄浦区南京东路636号',
    lng: 121.47837,
    lat: 31.23569,
    description: '난징동루에 있는 오래된 떡집입니다. 솽냥퇀(双酿团)과 칭퇀(青团)을 팝니다.',
    metro: '2·10호선 南京东路(난징동루)역',
  },
  {
    id: 'yu-garden',
    cityId: 'shanghai',
    name: '예원',
    nameLocal: '豫园',
    address: '上海市黄浦区豫园老街279号',
    lng: 121.49245,
    lat: 31.22695,
    description: '명나라 때 지은 정원입니다. 월요일 휴원으로 안내되어 있으니 가기 전에 확인합니다.',
    metro: '10·14호선 豫园(예원)역',
  },
  {
    id: 'xintiandi',
    cityId: 'shanghai',
    name: '신천지',
    nameLocal: '新天地',
    address: '上海市黄浦区太仓路181弄',
    lng: 121.47497,
    lat: 31.21999,
    description: '옛 석고문(石库门) 주택을 고쳐 만든 식당과 상점 거리입니다.',
    metro: '10·13호선 一大会址·新天地(신천지)역',
  },
  {
    id: 'tianzifang',
    cityId: 'shanghai',
    name: '티엔즈팡',
    nameLocal: '田子坊',
    address: '上海市黄浦区泰康路210弄',
    lng: 121.46865,
    lat: 31.20841,
    description: '좁은 골목에 공방과 작은 가게가 모여 있는 예술 거리입니다.',
    metro: '9호선 打浦桥(다푸차오)역',
  },
  {
    id: 'starbucks-roastery',
    cityId: 'shanghai',
    name: '스타벅스 리저브 로스터리',
    nameLocal: '星巴克臻选上海烘焙工坊',
    address: '上海市静安区南京西路789号兴业太古汇N110-N201',
    lng: 121.46239,
    lat: 31.23074,
    description: '매장 안에서 원두를 볶는 대형 스타벅스입니다.',
    metro: '2·12·13호선 南京西路(난징시루)역',
  },
  {
    id: 'zhujiajiao',
    cityId: 'shanghai',
    name: '주가각',
    nameLocal: '朱家角古镇',
    address: '上海市青浦区朱家角镇朱家角古镇',
    lng: 121.05342,
    lat: 31.11114,
    description: '시내에서 서쪽으로 떨어진 물가 마을입니다. 이동 시간을 따로 잡아야 합니다.',
    metro: '17호선 朱家角(주자자오)역',
    isSuburb: true,
  },
];

const placeById = new Map(PLACES.map((place) => [place.id, place]));

export function getPlace(placeId) {
  return placeById.get(placeId) ?? null;
}

/** 추천 장소를 일정에 넣을 수 있는 장소(Spot) 형태로 바꾼다. */
export function placeToSpot(place) {
  return {
    placeId: place.id,
    name: place.name,
    nameLocal: place.nameLocal,
    addressLocal: place.address,
    address: place.address,
    lng: place.lng,
    lat: place.lat,
  };
}
