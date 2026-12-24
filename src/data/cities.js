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
 * @property {string[]} [aliases] 같은 곳을 부르는 다른 한국어 이름. 검색에 쓴다.
 * @property {string} nameLocal   중국어 원본 (택시 기사에게 보여주는 이름)
 * @property {string} [nameEn]   입국신고서에 적는 영어 이름. 공항에만 있다.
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
 * @property {string} nameEn       입국신고서에 적는 영어 이름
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
    nameEn: 'Shanghai',
    lng: 121.473667,
    lat: 31.230525,
    gateways: [
      {
        id: 'PVG',
        name: '상하이 푸둥 국제공항',
        aliases: ['푸둥공항', '푸동공항', '상하이공항'],
        nameLocal: '上海浦东国际机场',
        nameEn: 'Shanghai Pudong Airport',
        lng: 121.808682,
        lat: 31.142267,
        address: '浦东新区迎宾大道6000号',
        kind: 'airport',
        primary: true,
      },
      {
        id: 'SHA',
        name: '상하이 훙차오 국제공항',
        aliases: ['훙차오공항', '홍차오공항', 'Hongqiao'],
        nameLocal: '上海虹桥国际机场',
        nameEn: 'Shanghai Hongqiao Airport',
        lng: 121.339775,
        lat: 31.196029,
        address: '长宁区虹桥路2550号',
        kind: 'airport',
      },
      {
        id: 'shanghai-hongqiao',
        name: '상하이훙차오역',
        aliases: ['훙차오역', '홍차오역'],
        nameLocal: '上海虹桥站',
        lng: 121.320081,
        lat: 31.193964,
        address: '闵行区申贵路1500号',
        kind: 'station',
      },
    ],
  },
  {
    id: 'jinan',
    name: '지난',
    nameLocal: '济南',
    nameEn: 'Jinan',
    lng: 117.022086,
    lat: 36.661373,
    gateways: [
      {
        id: 'TNA',
        name: '지난 야오창 국제공항',
        aliases: ['지난공항', '야오창공항'],
        nameLocal: '济南遥墙国际机场',
        nameEn: 'Jinan Airport',
        lng: 117.211395,
        lat: 36.850971,
        address: '历城区机场路1号',
        kind: 'airport',
        primary: true,
      },
      {
        id: 'jinan-station',
        name: '지난역',
        aliases: ['제남역'],
        nameLocal: '济南站',
        lng: 116.990536,
        lat: 36.671528,
        address: '天桥区车站街19号',
        kind: 'station',
      },
      {
        id: 'jinan-west',
        name: '지난서역',
        aliases: ['지난시역'],
        nameLocal: '济南西站',
        lng: 116.891331,
        lat: 36.668846,
        address: '槐荫区齐鲁大道6号',
        kind: 'station',
      },
    ],
  },
  {
    id: 'qingdao',
    name: '칭다오',
    nameLocal: '青岛',
    nameEn: 'Qingdao',
    lng: 120.382639,
    lat: 36.067082,
    gateways: [
      {
        id: 'TAO',
        name: '칭다오 자오둥 국제공항',
        aliases: ['칭다오공항'],
        nameLocal: '青岛胶东国际机场',
        nameEn: 'Qingdao Airport',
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
    nameEn: 'Beijing',
    lng: 116.397428,
    lat: 39.90923,
    gateways: [
      {
        id: 'PEK',
        name: '베이징 서우두 국제공항',
        aliases: ['서우두공항'],
        nameLocal: '北京首都国际机场',
        nameEn: 'Beijing Capital Airport',
        lng: 116.602545,
        lat: 40.080213,
        address: '首都机场路11号',
        kind: 'airport',
        primary: true,
      },
      {
        id: 'PKX',
        name: '베이징 다싱 국제공항',
        aliases: ['다싱공항', 'Daxing'],
        nameLocal: '北京大兴国际机场',
        nameEn: 'Beijing Daxing Airport',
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
    id: 'harbin',
    name: '하얼빈',
    nameLocal: '哈尔滨',
    nameEn: 'Harbin',
    lng: 126.627215,
    lat: 45.770125,
    gateways: [
      {
        id: 'HRB',
        name: '하얼빈 타이핑 국제공항',
        aliases: ['하얼빈공항', '타이핑공항'],
        nameLocal: '哈尔滨太平国际机场',
        nameEn: 'Harbin Airport',
        lng: 126.241474,
        lat: 45.611938,
        address: '道里区迎宾路',
        kind: 'airport',
        primary: true,
      },
      {
        id: 'harbin-station',
        name: '하얼빈역',
        aliases: ['하얼빈기차역'],
        nameLocal: '哈尔滨站',
        lng: 126.63269,
        lat: 45.761621,
        address: '南岗区铁路街1号',
        kind: 'station',
      },
    ],
  },
  {
    id: 'chengdu',
    name: '청두',
    nameLocal: '成都',
    nameEn: 'Chengdu',
    lng: 104.066541,
    lat: 30.572269,
    gateways: [
      {
        id: 'TFU',
        name: '청두 톈푸 국제공항',
        aliases: ['톈푸공항'],
        nameLocal: '成都天府国际机场',
        nameEn: 'Chengdu Tianfu Airport',
        lng: 104.446518,
        lat: 30.308016,
        address: '简阳市',
        kind: 'airport',
        primary: true,
      },
      {
        id: 'CTU',
        name: '청두 솽류 국제공항',
        aliases: ['솽류공항', 'Shuangliu'],
        nameLocal: '成都双流国际机场',
        nameEn: 'Chengdu Shuangliu Airport',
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
