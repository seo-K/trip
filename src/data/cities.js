/**
 * 여행 대상 도시와 그 관문(공항·기차역).
 *
 * 좌표는 Amap PlaceSearch(JS API v2.0)로 직접 조회해 넣은 GCJ-02 값이다.
 * 여기에 넣어두면 지도 키가 없거나 검색이 실패해도 공항·숙소 기준점이 바로 잡힌다.
 *
 * 도시를 추가하려면 이 배열에만 항목을 넣으면 된다.
 */

/**
 * @typedef {Object} Gateway
 * @property {string} id
 * @property {string} name        한국어 표시명
 * @property {string} nameLocal   중국어 원본 (택시 기사에게 보여주는 이름)
 * @property {number} lng
 * @property {number} lat
 * @property {string} address
 * @property {'airport'|'station'} kind
 * @property {boolean} [primary]  한국 직항이 주로 뜨는 곳 — 기본 선택값
 */

/**
 * @typedef {Object} City
 * @property {string} id
 * @property {string} name
 * @property {string} nameLocal
 * @property {number} lng         도심 중심 좌표 (지도 초기 위치)
 * @property {number} lat
 * @property {Gateway[]} gateways
 */

/** @type {City[]} */
export const CITIES = [
  {
    id: 'shanghai',
    name: '상하이',
    nameLocal: '上海',
    lng: 121.473667,
    lat: 31.230525,
    // 공항 좌표를 고덕에서 확인하면 추가한다. 비어 있으면 공항을 자동으로 넣지 않는다.
    gateways: [],
  },
  {
    id: 'qingdao',
    name: '칭다오',
    nameLocal: '青岛',
    lng: 120.382639,
    lat: 36.067082,
    gateways: [
      {
        id: 'TAO',
        name: '칭다오 자오둥 국제공항',
        nameLocal: '青岛胶东国际机场',
        lng: 120.093925,
        lat: 36.360083,
        address: '胶东机场地铁站出口步行180米',
        kind: 'airport',
        primary: true,
      },
      {
        id: 'qingdao-station',
        name: '칭다오역',
        nameLocal: '青岛站',
        lng: 120.312786,
        lat: 36.064812,
        address: '泰安路2号(青岛站地铁站B口旁)',
        kind: 'station',
      },
    ],
  },
  {
    id: 'beijing',
    name: '베이징',
    nameLocal: '北京',
    lng: 116.397428,
    lat: 39.90923,
    gateways: [
      {
        id: 'PEK',
        name: '베이징 서우두 국제공항',
        nameLocal: '北京首都国际机场',
        lng: 116.602545,
        lat: 40.080213,
        address: '首都机场路11号',
        kind: 'airport',
        primary: true,
      },
      {
        id: 'PKX',
        name: '베이징 다싱 국제공항',
        nameLocal: '北京大兴国际机场',
        lng: 116.429172,
        lat: 39.510561,
        address: '大安路',
        kind: 'airport',
      },
      {
        id: 'beijing-station',
        name: '베이징역',
        nameLocal: '北京站',
        lng: 116.427354,
        lat: 39.90283,
        address: '毛家湾胡同甲13号',
        kind: 'station',
      },
    ],
  },
  {
    id: 'chengdu',
    name: '청두',
    nameLocal: '成都',
    lng: 104.066541,
    lat: 30.572269,
    gateways: [
      {
        id: 'TFU',
        name: '청두 톈푸 국제공항',
        nameLocal: '成都天府国际机场',
        lng: 104.446518,
        lat: 30.308016,
        address: '简阳市',
        kind: 'airport',
        primary: true,
      },
      {
        id: 'CTU',
        name: '청두 솽류 국제공항',
        nameLocal: '成都双流国际机场',
        lng: 103.951229,
        lat: 30.559807,
        address: '机场北二路',
        kind: 'airport',
      },
      {
        id: 'chengdu-east',
        name: '청두동역',
        nameLocal: '成都东站',
        lng: 104.140947,
        lat: 30.628779,
        address: '邛崃山路333号',
        kind: 'station',
      },
    ],
  },
];

export function getCity(cityId) {
  return CITIES.find((c) => c.id === cityId) ?? null;
}

export function getGateway(cityId, gatewayId) {
  const city = getCity(cityId);
  if (!city) return null;
  return city.gateways.find((g) => g.id === gatewayId) ?? null;
}

/** 한국에서 들어오는 국제공항 기본값. */
export function defaultGateway(cityId) {
  const city = getCity(cityId);
  if (!city) return null;
  return city.gateways.find((g) => g.primary) ?? city.gateways[0] ?? null;
}

/** 관문/숙소를 일정에 넣을 수 있는 장소 형태로 바꾼다. */
export function gatewayToSpot(gateway) {
  return {
    name: gateway.name,
    nameLocal: gateway.nameLocal,
    addressLocal: gateway.address,
    address: gateway.address,
    lng: gateway.lng,
    lat: gateway.lat,
  };
}
