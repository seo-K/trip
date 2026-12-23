import { layers, namedFlavor } from '@protomaps/basemaps';
import { addProtocol, setWorkerUrl, type StyleSpecification } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { FileSource, PMTiles, Protocol } from 'pmtiles';

const ARCHIVE = 'shanghai.pmtiles';
const asset = (path: string) => new URL(`${import.meta.env.BASE_URL}map/${path}`, window.location.origin).href;

let archive: Promise<void> | null = null;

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
export function loadMapArchive(): Promise<void> {
  archive ??= registerArchive().catch((error: unknown) => {
    archive = null;
    throw error;
  });
  return archive;
}

export function createMapStyle(): StyleSpecification {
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
    layers: layers('basemap', namedFlavor('light'), { lang: 'ko' }),
  };
}
