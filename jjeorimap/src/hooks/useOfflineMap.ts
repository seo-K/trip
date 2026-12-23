import {
  AttributionControl,
  GeolocateControl,
  LngLatBounds,
  Map as MapLibreMap,
  Marker,
  NavigationControl,
} from 'maplibre-gl';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { toMapCoord } from '../lib/coords';
import { createMapStyle, loadMapArchive } from '../lib/mapStyle';
import { createPin, highlightPin, overviewItems } from '../lib/mapPins';
import type { NumberedPlace } from '../types/place';

export type MapState = 'loading' | 'ready' | 'failed';

export function useOfflineMap(
  container: RefObject<HTMLDivElement | null>,
  items: NumberedPlace[],
  selectedId: string | null,
): MapState {
  const [state, setState] = useState<MapState>('loading');
  const mapRef = useRef<MapLibreMap | null>(null);
  const pins = useRef(new Map<string, HTMLAnchorElement>());

  useEffect(() => {
    let cancelled = false;

    loadMapArchive()
      .then(() => {
        if (cancelled || !container.current) return;
        const map = new MapLibreMap({
          container: container.current,
          style: createMapStyle(),
          center: [121.465, 31.222],
          zoom: 12,
          minZoom: 9,
          maxZoom: 17,
          attributionControl: false,
          dragRotate: false,
          pitchWithRotate: false,
          localIdeographFontFamily: "'PingFang SC', 'Noto Sans SC', 'Noto Sans KR', sans-serif",
          locale: {
            'NavigationControl.ZoomIn': '확대',
            'NavigationControl.ZoomOut': '축소',
            'GeolocateControl.FindMyLocation': '내 위치',
            'GeolocateControl.LocationNotAvailable': '위치를 확인할 수 없음',
            'AttributionControl.ToggleAttribution': '지도 출처',
          },
        });
        map.touchZoomRotate.disableRotation();
        map.addControl(new AttributionControl({ compact: true }), 'bottom-left');
        map.addControl(new NavigationControl({ showCompass: false }), 'top-right');
        map.addControl(new GeolocateControl({ trackUserLocation: true }), 'top-right');
        mapRef.current = map;
        setState('ready');
      })
      .catch(() => {
        if (!cancelled) setState('failed');
      });

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [container]);

  useEffect(() => {
    const map = mapRef.current;
    if (state !== 'ready' || !map) return;

    const markers = items.map((item) => {
      const pin = createPin(item);
      pins.current.set(item.place.id, pin);
      return new Marker({ element: pin }).setLngLat(toMapCoord(item.place.coord)).addTo(map);
    });

    return () => {
      markers.forEach((marker) => marker.remove());
      pins.current.clear();
    };
  }, [items, state]);

  useEffect(() => {
    const map = mapRef.current;
    if (state !== 'ready' || !map) return;

    highlightPin(pins.current, selectedId);

    const selected = items.find(({ place }) => place.id === selectedId);
    if (selected) {
      map.jumpTo({ center: toMapCoord(selected.place.coord), zoom: 14.5 });
      return;
    }
    const targets = overviewItems(items);
    if (targets.length === 0) return;
    const bounds = new LngLatBounds();
    targets.forEach(({ place }) => bounds.extend(toMapCoord(place.coord)));
    map.fitBounds(bounds, { padding: 44, maxZoom: 14.5, animate: false });
  }, [items, selectedId, state]);

  return state;
}
