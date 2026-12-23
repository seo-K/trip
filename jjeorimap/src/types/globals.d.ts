/** 빌드할 때 AMAP_KEY 환경 변수로 채웁니다. 없으면 빈 문자열입니다. */
declare const __AMAP_KEY__: string;

/** 쩌리맵에서 쓰는 고덕 JS API 2.0 기능만 적은 타입입니다. */
declare namespace AMap {
  type LngLat = [number, number];

  class Map {
    constructor(container: HTMLElement, options: Record<string, unknown>);
    add(overlays: Marker[]): void;
    remove(overlays: Marker[]): void;
    addControl(control: object): void;
    on(event: 'complete', handler: () => void): void;
    setZoomAndCenter(zoom: number, center: LngLat, immediately?: boolean): void;
    setFitView(
      overlays: Marker[],
      immediately?: boolean,
      avoid?: [number, number, number, number],
      maxZoom?: number,
    ): void;
    destroy(): void;
  }

  class Marker {
    constructor(options: Record<string, unknown>);
  }

  class ToolBar {
    constructor(options?: Record<string, unknown>);
  }

  class Geolocation {
    constructor(options?: Record<string, unknown>);
  }
}

/** 보안 키를 직접 넣거나, 보안 키를 붙여 주는 서버 주소를 넣습니다. */
type AmapSecurityConfig = { securityJsCode: string } | { serviceHost: string };

interface Window {
  AMap?: typeof AMap;
  _AMapSecurityConfig?: AmapSecurityConfig;
}
