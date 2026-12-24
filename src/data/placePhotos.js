/**
 * 추천 장소 사진. 파일은 public/places/에 있고, 첫 사진이 목록에 작게 나온다.
 * 저장소가 공개라서 직접 찍은 사진이나 이용 조건을 확인한 사진만 넣는다.
 * 지금 사진은 모두 위키미디어 공용에서 받아 3:2로 자르고 크기를 줄인 것이다.
 *
 * @typedef {Object} PlacePhoto
 * @property {string} file        public/places/ 안의 파일 이름 (장소id_01.webp)
 * @property {string} caption
 * @property {string} author
 * @property {string} [license]     직접 찍은 사진이면 비워 둔다.
 * @property {string} [licenseUrl]
 * @property {string} [source]      원본 페이지
 */

/** @type {Record<string, PlacePhoto[]>} 장소 id별 사진 */
export const PLACE_PHOTOS = {
  zhanqiao: [
    {
      file: 'zhanqiao_01.webp',
      caption: '바다 위로 뻗은 잔교',
      author: 'Windmemories',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      source: 'https://commons.wikimedia.org/wiki/File:20240729_Zhanqiao_01.jpg',
    },
    {
      file: 'zhanqiao_02.webp',
      caption: '잔교 옆 모래사장',
      author: 'K.Y.K.Z.K.',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      source: 'https://commons.wikimedia.org/wiki/File:A_view_of_the_Zhanqiao_pier.jpg',
    },
    {
      file: 'zhanqiao_03.webp',
      caption: '잔교의 밤 조명쇼',
      author: 'Benlisquare',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      source: 'https://commons.wikimedia.org/wiki/File:Evening_lightshow_at_Zhanqiao_Pier.jpg',
    },
  ],
  xiaoyushan: [
    {
      file: 'xiaoyushan_01.webp',
      caption: '소어산에서 본 잔교와 바다',
      author: 'Sprt98',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      source: 'https://commons.wikimedia.org/wiki/File:%E4%BB%8E%E5%B0%8F%E9%B1%BC%E5%B1%B1%E7%9C%8B%E6%A0%88%E6%A1%A5.jpg',
    },
    {
      file: 'xiaoyushan_02.webp',
      caption: '소어산에서 내려다본 붉은 지붕',
      author: '---=XEON=---',
      license: 'CC BY 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
      source: 'https://commons.wikimedia.org/wiki/File:View_To_Qingdao_-_panoramio_(1).jpg',
    },
    {
      file: 'xiaoyushan_03.webp',
      caption: '공원 꼭대기의 누각 람조각',
      author: 'Sprt98',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      source: 'https://commons.wikimedia.org/wiki/File:%E5%B0%8F%E9%B1%BC%E5%B1%B1%E5%85%AC%E5%9B%AD%E2%80%94%E2%80%94%E8%A7%88%E6%BD%AE%E9%98%81.jpg',
    },
  ],
  'signal-hill': [
    {
      file: 'signal-hill_01.webp',
      caption: '특이하게 생긴 회전 전망대',
      author: 'Sprt98',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      source: 'https://commons.wikimedia.org/wiki/File:%E9%9D%92%E5%B2%9B%E4%BF%A1%E5%8F%B7%E5%B1%B1%E5%85%AC%E5%9B%AD%E2%80%94%E2%80%94%E6%97%8B%E8%BD%AC%E8%A7%82%E6%99%AF%E6%A5%BC.jpg',
    },
    {
      file: 'signal-hill_02.webp',
      caption: '멀리서 본 신호산. 빨간 공이 보이면 거기다',
      author: 'Sprt98',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      source: 'https://commons.wikimedia.org/wiki/File:%E4%BB%8E%E5%B0%8F%E9%B1%BC%E5%B1%B1%E7%9C%8B%E4%BF%A1%E5%8F%B7%E5%B1%B1.jpg',
    },
    {
      file: 'signal-hill_03.webp',
      caption: '시내를 내려다보는 전망 마당',
      author: 'Sprt98',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      source: 'https://commons.wikimedia.org/wiki/File:%E9%9D%92%E5%B2%9B%E4%BF%A1%E5%8F%B7%E5%B1%B1%E5%85%AC%E5%9B%AD%E2%80%94%E2%80%94%E8%B8%8F%E6%B5%AA%E8%A7%82%E6%99%AF%E5%8F%B0.jpg',
    },
  ],
  'may-fourth-square': [
    {
      file: 'may-fourth-square_01.webp',
      caption: '해 질 무렵의 5월의 바람',
      author: 'Kiddokidoki',
      license: 'CC BY 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
      source: 'https://commons.wikimedia.org/wiki/File:May_Fourth_Square_Twilight.jpg',
    },
    {
      file: 'may-fourth-square_02.webp',
      caption: '5월의 바람',
      author: 'Windmemories',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      source: 'https://commons.wikimedia.org/wiki/File:20151212_May_Wind.jpg',
    },
  ],
  taidong: [
    {
      file: 'taidong_01.webp',
      caption: '타이동 먹자골목 입구 간판',
      author: 'N509FZ',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      source: 'https://commons.wikimedia.org/wiki/File:Zier_Street_(Changxing_Rd)_Night_Market,_Taidong_(20230427200103).jpg',
    },
    {
      file: 'taidong_02.webp',
      caption: '사람 많은 밤의 야시장',
      author: 'N509FZ',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      source: 'https://commons.wikimedia.org/wiki/File:Zier_Street_(Changxing_Rd)_Night_Market,_Taidong_(20230427200107).jpg',
    },
    {
      file: 'taidong_03.webp',
      caption: '네온 간판이 이어진 거리',
      author: 'CHENG SHIYI',
      license: 'CC0',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      source: 'https://commons.wikimedia.org/wiki/File:Qingdao_Taidong_Pedestrian_Street.jpg',
    },
  ],
  'beer-museum': [
    {
      file: 'beer-museum_01.webp',
      caption: '지붕 위 맥주캔이 보이면 다 온 것',
      author: 'N509FZ',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      source: 'https://commons.wikimedia.org/wiki/File:Affiliated_shops_of_Tsingtao_Brewery_Museum_(20250919133830).jpg',
    },
    {
      file: 'beer-museum_02.webp',
      caption: '박물관 안마당',
      author: 'Suginami',
      license: 'CC0',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      source: 'https://commons.wikimedia.org/wiki/File:Tsingtao_Brewery_Museum_inside_2024.jpg',
    },
    {
      file: 'beer-museum_03.webp',
      caption: '덩저우루 56호 공장 정문',
      author: 'N509FZ',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      source: 'https://commons.wikimedia.org/wiki/File:Tsingtao_Brewery_No._1_Factory_(20250919130654).jpg',
    },
  ],
  'zhongshan-road': [
    {
      file: 'zhongshan-road_01.webp',
      caption: '중산로 글자 조형물이 있는 거리',
      author: 'Windmemories',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      source: 'https://commons.wikimedia.org/wiki/File:20240730_Zhongshan_Road,_Qingdao_02.jpg',
    },
    {
      file: 'zhongshan-road_02.webp',
      caption: '유럽풍 건물과 노천 자리',
      author: 'Windmemories',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      source: 'https://commons.wikimedia.org/wiki/File:20240730_Zhongshan_Road,_Qingdao_01.jpg',
    },
    {
      file: 'zhongshan-road_03.webp',
      caption: '중산로 106호 건물',
      author: 'Windmemories',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      source: 'https://commons.wikimedia.org/wiki/File:20240730_106_Zhongshan_Road.jpg',
    },
  ],
  'st-michael': [
    {
      file: 'st-michael_01.webp',
      caption: '쌍둥이 첨탑이 있는 성당 정면',
      author: 'Air7538',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      source: 'https://commons.wikimedia.org/wiki/File:St._Michael%27s_Cathedral_Qingdao_20250601.jpg',
    },
    {
      file: 'st-michael_02.webp',
      caption: '광장에서 본 성당',
      author: '瑞丽江的河水',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      source: 'https://commons.wikimedia.org/wiki/File:%E5%9C%A3%E5%BC%A5%E7%88%B1%E5%B0%94%E5%A4%A7%E6%95%99%E5%A0%82_-_2023-08-24.jpg',
    },
    {
      file: 'st-michael_03.webp',
      caption: '밤의 성당',
      author: 'K.Y.K.Z.K.',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      source: 'https://commons.wikimedia.org/wiki/File:St._Michael%27s_Cathedral_at_night.jpg',
    },
  ],
};

export const photosOf = (placeId) => PLACE_PHOTOS[placeId] ?? [];

export const photoUrl = (photo) => `${import.meta.env.BASE_URL}places/${photo.file}`;
