import {
  AttributionControl,
  GeolocateControl,
  LngLatBounds,
  Map as MapLibreMap,
  Marker,
  NavigationControl,
} from 'maplibre-gl';
import { useEffect, useRef, useState } from 'react';
import { buildMarkerElement, buildRoutes } from '../amap/markerContent.js';
import { toMapCoord } from './coords.js';
import { isInMap } from './offlineMaps.js';
import { createMapStyle, loadMapArchive } from './mapStyle.js';

const FIT_OPTIONS = {
  padding: { top: 80, bottom: 40, left: 50, right: 50 },
  maxZoom: 14.5,
  animate: false,
};

const LOCALE = {
  'NavigationControl.ZoomIn': '확대',
  'NavigationControl.ZoomOut': '축소',
  'GeolocateControl.FindMyLocation': '내 위치',
  'GeolocateControl.LocationNotAvailable': '위치를 확인할 수 없음',
  'AttributionControl.ToggleAttribution': '지도 출처',
};

/**
 * 저장해 둔 지도 파일로 그리는 오프라인 지도. useMapOverlays와 같은 view를 받는다.
 *
 * @returns {{state: 'loading'|'ready'|'failed', handlesRef: React.RefObject}}
 */
export function useOfflineMap(containerRef, view, { mapId, center, activeSpotId, onMarkerClick }) {
  const { key, spots, showRoute, theme } = view;
  const [state, setState] = useState('loading');
  const [map, setMap] = useState(null);
  const [initialCenter] = useState(center);
  const fittedKeyRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    let instance = null;

    loadMapArchive(mapId)
      .then(() => {
        if (cancelled || !containerRef.current) return;
        instance = new MapLibreMap({
          container: containerRef.current,
          style: createMapStyle(mapId),
          center: toMapCoord({ lng: initialCenter[0], lat: initialCenter[1] }),
          zoom: 12,
          minZoom: 9,
          maxZoom: 17,
          attributionControl: false,
          dragRotate: false,
          pitchWithRotate: false,
          localIdeographFontFamily: "'PingFang SC', 'Noto Sans SC', 'Noto Sans KR', sans-serif",
          locale: LOCALE,
        });
        instance.touchZoomRotate.disableRotation();
        instance.addControl(new AttributionControl({ compact: true }), 'bottom-left');
        instance.addControl(new NavigationControl({ showCompass: false }), 'top-right');
        instance.addControl(new GeolocateControl({ trackUserLocation: true }), 'top-right');
        instance.once('load', () => {
          if (cancelled) return;
          setMap(instance);
          setState('ready');
        });
      })
      .catch(() => {
        if (!cancelled) setState('failed');
      });

    return () => {
      cancelled = true;
      instance?.remove();
      setMap(null);
    };
  }, [containerRef, initialCenter, mapId]);

  useEffect(() => {
    if (!map) return undefined;
    const markers = spots.map((spot) => {
      const active = spot.id === activeSpotId;
      const element = buildMarkerElement(spot, { active, onTap: () => onMarkerClick(spot.id) });
      element.style.zIndex = active ? 2 : Number(!spot.dimmed);
      return new Marker({ element, anchor: 'center' }).setLngLat(toMapCoord(spot)).addTo(map);
    });
    return () => markers.forEach((marker) => marker.remove());
  }, [map, spots, activeSpotId, onMarkerClick]);

  useEffect(() => {
    if (!map || !showRoute) return undefined;
    const routes = buildRoutes(spots, theme);
    routes.forEach(({ id, color, opacity, dashed, spots: daySpots }) => {
      map.addSource(id, {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: { type: 'LineString', coordinates: daySpots.map(toMapCoord) },
        },
      });
      const layout = { 'line-cap': 'round', 'line-join': 'round' };
      map.addLayer({
        id: `${id}-outline`,
        type: 'line',
        source: id,
        layout,
        paint: { 'line-color': '#ffffff', 'line-width': 9, 'line-opacity': opacity },
      });
      map.addLayer({
        id,
        type: 'line',
        source: id,
        layout,
        paint: {
          'line-color': color,
          'line-width': 5,
          'line-opacity': opacity,
          ...(dashed && { 'line-dasharray': [0.2, 2] }),
        },
      });
    });
    return () => {
      // 지도가 먼저 제거됐으면 레이어도 이미 없다.
      if (!map.style) return;
      routes.forEach(({ id }) => {
        map.removeLayer(id);
        map.removeLayer(`${id}-outline`);
        map.removeSource(id);
      });
    };
  }, [map, spots, showRoute, theme]);

  const handlesRef = useRef({});
  handlesRef.current = {
    focusSpot: (spotId) => {
      const spot = spots.find((item) => item.id === spotId);
      if (spot) map?.jumpTo({ center: toMapCoord(spot), zoom: Math.max(map.getZoom(), 14) });
    },
    fitAll: () => {
      const targets = spots.filter((spot) => !spot.skipFit && isInMap(mapId, spot));
      if (!map || targets.length === 0) return;
      const bounds = new LngLatBounds();
      targets.forEach((spot) => bounds.extend(toMapCoord(spot)));
      map.fitBounds(bounds, FIT_OPTIONS);
    },
  };

  useEffect(() => {
    if (!map || spots.length === 0) {
      fittedKeyRef.current = null;
      return;
    }
    if (fittedKeyRef.current === key) return;
    fittedKeyRef.current = key;
    handlesRef.current.fitAll();
  }, [map, key, spots]);

  return { state, handlesRef };
}
