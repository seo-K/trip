import { useEffect, useRef } from 'react';
import { buildMarkerElement, buildRoutes } from './markerContent.js';
import { safely } from './safely.js';

/** setFitView 여백: 위, 아래, 왼쪽, 오른쪽. 위쪽은 버튼 자리를 더 비운다. */
const FIT_PADDING = [80, 40, 50, 50];
const FIT_MAX_ZOOM = 15;

/**
 * 장소 핀과 경로선을 지도에 맞춘다.
 *
 * Markers are tracked in a ref keyed by spot id and diffed, not rebuilt: a full
 * teardown on every render would make the map flicker on each keystroke in a
 * notes field.
 *
 * @param {object|null} map
 * @param {object|null} AMap
 * @param {{key: string, spots: Array, showRoute: boolean, theme: object}} view
 * @param {{activeSpotId: string|null, onMarkerClick: (spotId: string) => void}} options
 */
export function useMapOverlays(map, AMap, view, { activeSpotId, onMarkerClick }) {
  const { key, spots, showRoute, theme } = view;
  const markersRef = useRef(new Map()); // spotId -> AMap.Marker
  const linesRef = useRef([]);
  const fittedKeyRef = useRef(null);

  useEffect(() => {
    if (!map || !AMap) return;

    const markers = markersRef.current;
    const seen = new Set(spots.map((spot) => spot.id));

    for (const [id, marker] of markers) {
      if (seen.has(id)) continue;
      map.remove(marker);
      markers.delete(id);
    }

    spots.forEach((spot) => {
      const active = spot.id === activeSpotId;
      const content = buildMarkerElement(spot, { active });
      const position = [spot.lng, spot.lat];
      let marker = markers.get(spot.id);
      if (marker) {
        marker.setPosition(position);
        marker.setContent(content);
      } else {
        marker = new AMap.Marker({ position, content, anchor: 'center' });
        marker.on('click', () => onMarkerClick(spot.id));
        map.add(marker);
        markers.set(spot.id, marker);
      }
      marker.setzIndex(active ? 200 : 100);
    });
  }, [map, AMap, spots, activeSpotId, onMarkerClick]);

  useEffect(() => {
    if (!map || !AMap || !showRoute) return undefined;

    linesRef.current = buildRoutes(spots, theme).map(
      ({ color, dashed, spots: daySpots }) =>
        new AMap.Polyline({
          path: daySpots.map((spot) => [spot.lng, spot.lat]),
          strokeColor: color,
          strokeWeight: 5,
          strokeOpacity: 1,
          isOutline: true,
          outlineColor: '#ffffff',
          borderWeight: 2,
          strokeStyle: dashed ? 'dashed' : 'solid',
          strokeDasharray: dashed ? [6, 8] : undefined,
          showDir: !dashed,
          lineJoin: 'round',
          lineCap: 'round',
          zIndex: 50,
        }),
    );
    map.add(linesRef.current);
    return () => {
      // 화면을 떠날 때는 지도가 먼저 없어져 있을 수 있다.
      safely(() => map.remove(linesRef.current));
      linesRef.current = [];
    };
  }, [map, AMap, spots, showRoute, theme]);

  const handlesRef = useRef({});
  handlesRef.current = {
    focusSpot: (spotId) => {
      const marker = markersRef.current.get(spotId);
      if (marker) map?.setZoomAndCenter(Math.max(map.getZoom(), 14), marker.getPosition());
    },
    fitAll: () => {
      const overlays = spots
        .filter((spot) => !spot.skipFit)
        .map((spot) => markersRef.current.get(spot.id))
        .filter(Boolean);
      if (overlays.length > 0) map?.setFitView(overlays, false, FIT_PADDING, FIT_MAX_ZOOM);
    },
  };

  // 화면이 바뀌거나 첫 장소가 생기면 전체를 맞춘다. 그 뒤로는 사용자가 옮긴 위치를 유지한다.
  useEffect(() => {
    if (!map || spots.length === 0) {
      fittedKeyRef.current = null;
      return;
    }
    if (fittedKeyRef.current === key) return;
    fittedKeyRef.current = key;
    handlesRef.current.fitAll();
  }, [map, key, spots]);

  // 지도는 useMapInstance가 없애므로, 다음 지도를 위해 참조만 비운다.
  useEffect(() => {
    const markers = markersRef.current;
    return () => {
      markers.clear();
      fittedKeyRef.current = null;
    };
  }, [map]);

  return handlesRef;
}
