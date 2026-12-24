import { layers, namedFlavor } from '@protomaps/basemaps';
import { addProtocol, setWorkerUrl } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { FileSource, PMTiles, Protocol } from 'pmtiles';
import { readMapFile } from './mapFiles.js';

const archiveName = (mapId) => `${mapId}.pmtiles`;
const asset = (path) => new URL(`${import.meta.env.BASE_URL}map/${path}`, window.location.origin).href;

/** 핀과 경로가 잘 보이도록 연한 초록과 크림색으로 맞춘다. */
const PASTEL_COLORS = {
  background: '#faf9f4',
  earth: '#faf9f4',
  water: '#cfe5dc',
  park_a: '#dcebd3',
  park_b: '#dcebd3',
  wood_a: '#dcebd3',
  wood_b: '#dcebd3',
  scrub_a: '#dcebd3',
  scrub_b: '#dcebd3',
  zoo: '#dcebd3',
  aerodrome: '#efede4',
  runway: '#e6e3d6',
  hospital: '#f3efe4',
  school: '#f3efe4',
  industrial: '#f3f2ec',
  pedestrian: '#f3f1e8',
  buildings: '#efede4',
  highway: '#f3e2b0',
  highway_casing_early: '#e8d59a',
  highway_casing_late: '#e8d59a',
  major: '#f7edcf',
  major_casing_early: '#ebdfb8',
  major_casing_late: '#ebdfb8',
  link: '#f7edcf',
  link_casing: '#ebdfb8',
  bridges_highway: '#f3e2b0',
  bridges_highway_casing: '#e8d59a',
  bridges_major: '#f7edcf',
  bridges_major_casing: '#ebdfb8',
  bridges_link: '#f7edcf',
  bridges_link_casing: '#ebdfb8',
  minor_a: '#ffffff',
  minor_b: '#ffffff',
  minor_casing: '#e9e7dd',
  subplace_label: '#6f7468',
  city_label: '#39433a',
  ocean_label: '#5f8576',
  pois: Object.fromEntries(
    ['blue', 'green', 'lapis', 'pink', 'red', 'slategray', 'tangerine', 'turquoise'].map((name) => [
      name,
      '#6f7468',
    ]),
  ),
};

/** 가게와 역의 아이콘은 빨강, 파랑이 섞인 그림이라 이름만 남긴다. */
function withoutPoiIcons(layer) {
  if (layer.id !== 'pois') return layer;
  const { 'icon-image': _icon, ...layout } = layer.layout;
  return { ...layer, layout };
}

const archives = new Map();
let protocol = null;

function getProtocol() {
  if (protocol) return protocol;
  setWorkerUrl(workerUrl);
  protocol = new Protocol();
  addProtocol('pmtiles', protocol.tile);
  return protocol;
}

async function registerArchive(mapId) {
  const file = new File([await readMapFile(mapId)], archiveName(mapId));
  getProtocol().add(new PMTiles(new FileSource(file)));
}

/** 지도 파일을 한 번만 읽습니다. 실패하면 다음 호출에서 다시 시도합니다. */
export function loadMapArchive(mapId) {
  if (!archives.has(mapId)) {
    const loading = registerArchive(mapId).catch((error) => {
      archives.delete(mapId);
      throw error;
    });
    archives.set(mapId, loading);
  }
  return archives.get(mapId);
}

export function createMapStyle(mapId) {
  return {
    version: 8,
    glyphs: decodeURI(asset('fonts/{fontstack}/{range}.pbf')),
    sprite: asset('sprites/light'),
    sources: {
      basemap: {
        type: 'vector',
        url: `pmtiles://${archiveName(mapId)}`,
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      },
    },
    layers: layers('basemap', { ...namedFlavor('light'), ...PASTEL_COLORS }, { lang: 'ko' }).map(
      withoutPoiIcons,
    ),
  };
}
