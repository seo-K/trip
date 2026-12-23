import { layers, namedFlavor } from '@protomaps/basemaps';
import { addProtocol, setWorkerUrl } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { FileSource, PMTiles, Protocol } from 'pmtiles';

const ARCHIVE = 'shanghai.pmtiles';
const asset = (path) => new URL(`${import.meta.env.BASE_URL}map/${path}`, window.location.origin).href;

/** 온라인에서 쓰는 고덕지도와 이어져 보이도록 색을 맞춘다. */
const AMAP_COLORS = {
  background: '#f2f3f5',
  earth: '#f4f4f2',
  water: '#a9c9fb',
  park_a: '#c8ecbf',
  park_b: '#b2e3a5',
  wood_a: '#c8ecbf',
  wood_b: '#b2e3a5',
  scrub_a: '#c8ecbf',
  scrub_b: '#b2e3a5',
  hospital: '#f7e9e9',
  school: '#f1efe6',
  industrial: '#eceef1',
  pedestrian: '#efeee8',
  buildings: '#e6e6e6',
  highway: '#f9a94a',
  highway_casing_early: '#e58d2b',
  highway_casing_late: '#e58d2b',
  major: '#fde08c',
  major_casing_early: '#ecc665',
  major_casing_late: '#ecc665',
  link: '#fbc877',
  link_casing: '#e5a550',
  bridges_highway: '#f9a94a',
  bridges_highway_casing: '#e58d2b',
  bridges_major: '#fde08c',
  bridges_major_casing: '#ecc665',
  bridges_link: '#fbc877',
  bridges_link_casing: '#e5a550',
  minor_a: '#ffffff',
  minor_b: '#ffffff',
  minor_casing: '#dfe2e6',
  subplace_label: '#5d6570',
  city_label: '#2b3038',
};

let archive = null;

async function registerArchive() {
  setWorkerUrl(workerUrl);
  const response = await fetch(asset(ARCHIVE));
  if (!response.ok) throw new Error(`지도 파일 응답 오류: ${response.status}`);
  // 파일을 통째로 읽습니다. 서비스 워커 캐시는 부분 요청(Range)을 처리하지 못하기 때문입니다.
  const file = new File([await response.blob()], ARCHIVE);
  const protocol = new Protocol();
  protocol.add(new PMTiles(new FileSource(file)));
  addProtocol('pmtiles', protocol.tile);
}

/** 지도 파일을 한 번만 읽습니다. 실패하면 다음 호출에서 다시 시도합니다. */
export function loadMapArchive() {
  archive ??= registerArchive().catch((error) => {
    archive = null;
    throw error;
  });
  return archive;
}

export function createMapStyle() {
  return {
    version: 8,
    glyphs: decodeURI(asset('fonts/{fontstack}/{range}.pbf')),
    sprite: asset('sprites/light'),
    sources: {
      basemap: {
        type: 'vector',
        url: `pmtiles://${ARCHIVE}`,
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      },
    },
    layers: layers('basemap', { ...namedFlavor('light'), ...AMAP_COLORS }, { lang: 'ko' }),
  };
}
