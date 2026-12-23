import { useEffect, useRef } from 'react';
import { buildMarkerElement, buildInfoWindowContent } from './markerContent.js';
import { getPhoto } from '../data/photoStore.js';

/**
 * Syncs map overlays to the ordered spot list.
 *
 * Markers are tracked in a ref keyed by spot id and diffed, not rebuilt: a full
 * teardown on every render would make the map flicker on each keystroke in a
 * notes field, and would drop the open info window.
 *
 * @param {object|null} map
 * @param {object|null} AMap
 * @param {Array} orderedSpots  from flattenSpots()
 * @param {{activeSpotId?: string|null, onMarkerClick?: (spot) => void}} options
 */
export function useMarkersAndPolyline(map, AMap, orderedSpots, options = {}) {
  const { activeSpotId = null, onMarkerClick } = options;

  const markersRef = useRef(new Map()); // spotId -> AMap.Marker
  const polylineRef = useRef(null);
  const infoWindowRef = useRef(null);
  const objectUrlsRef = useRef(new Set()); // photo blob URLs to revoke
  const clickHandlerRef = useRef(onMarkerClick);
  const didFitRef = useRef(false);

  // Keep the click handler current without re-running the sync effect.
  useEffect(() => {
    clickHandlerRef.current = onMarkerClick;
  }, [onMarkerClick]);

  /* --- create / update / remove markers and the route polyline --- */
  useEffect(() => {
    if (!map || !AMap) return;

    const markers = markersRef.current;
    const seen = new Set();

    orderedSpots.forEach((spot) => {
      seen.add(spot.id);
      const position = [spot.lng, spot.lat];
      const content = buildMarkerElement(spot, { active: spot.id === activeSpotId });
      const existing = markers.get(spot.id);

      if (existing) {
        existing.setPosition(position);
        existing.setContent(content);
        existing.setExtData(spot);
      } else {
        const marker = new AMap.Marker({
          position,
          content,
          anchor: 'bottom-center',
          extData: spot,
          zIndex: 100,
        });
        marker.on('click', () => {
          // Read the latest spot off the marker, not the closure.
          const current = marker.getExtData();
          openInfoWindow(map, AMap, marker, current, infoWindowRef, objectUrlsRef);
          clickHandlerRef.current?.(current);
        });
        map.add(marker);
        markers.set(spot.id, marker);
      }
    });

    for (const [id, marker] of markers) {
      if (!seen.has(id)) {
        map.remove(marker);
        markers.delete(id);
      }
    }

    // The route line follows the same order as the numbered markers.
    const path = orderedSpots.map((s) => [s.lng, s.lat]);
    if (path.length > 1) {
      if (polylineRef.current) {
        polylineRef.current.setPath(path);
      } else {
        polylineRef.current = new AMap.Polyline({
          path,
          strokeColor: '#3b82f6',
          strokeWeight: 4,
          strokeOpacity: 0.85,
          strokeStyle: 'dashed',
          strokeDasharray: [8, 6],
          showDir: true,
          lineJoin: 'round',
          zIndex: 50,
        });
        map.add(polylineRef.current);
      }
    } else if (polylineRef.current) {
      map.remove(polylineRef.current);
      polylineRef.current = null;
    }

    // Frame everything the first time spots appear; afterwards leave the user's
    // pan/zoom alone so adding a spot doesn't yank the viewport around.
    if (!didFitRef.current && orderedSpots.length > 0) {
      didFitRef.current = true;
      const overlays = [...markers.values()];
      if (polylineRef.current) overlays.push(polylineRef.current);
      map.setFitView(overlays, false, [60, 60, 60, 60]);
    }
    if (orderedSpots.length === 0) didFitRef.current = false;
  }, [map, AMap, orderedSpots, activeSpotId]);

  /* --- teardown --- */
  useEffect(() => {
    const markers = markersRef.current;
    const urls = objectUrlsRef.current;
    return () => {
      if (map) {
        markers.forEach((marker) => map.remove(marker));
        if (polylineRef.current) map.remove(polylineRef.current);
      }
      markers.clear();
      polylineRef.current = null;
      infoWindowRef.current?.close();
      infoWindowRef.current = null;
      releaseInfoContent();
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, [map]);

  // Imperative handles, kept in refs so their identity stays stable across
  // renders while still closing over the current map/AMap.
  const focusSpot = useRef(null);
  focusSpot.current = (spotId) => {
    const marker = markersRef.current.get(spotId);
    if (!marker || !map || !AMap) return;
    map.setCenter(marker.getPosition());
    if (map.getZoom() < 13) map.setZoom(14);
    openInfoWindow(map, AMap, marker, marker.getExtData(), infoWindowRef, objectUrlsRef);
  };

  /** Re-frame all overlays on demand (the "전체 보기" button). */
  const fitAll = useRef(null);
  fitAll.current = () => {
    if (!map) return;
    const overlays = [...markersRef.current.values()];
    if (polylineRef.current) overlays.push(polylineRef.current);
    if (overlays.length) map.setFitView(overlays, false, [60, 60, 60, 60]);
  };

  return {
    focusSpot: (id) => focusSpot.current(id),
    fitAll: () => fitAll.current(),
  };
}

/**
 * The info-window content node currently in use. Its listeners must be released
 * before a new node replaces it, otherwise every reopen leaks another handler.
 */
let activeInfoContent = null;

export function releaseInfoContent() {
  activeInfoContent?.cleanup?.();
  activeInfoContent = null;
}

/** Opens (creating if needed) the shared info window over a marker. */
async function openInfoWindow(map, AMap, marker, spot, infoWindowRef, objectUrlsRef) {
  if (!infoWindowRef.current) {
    infoWindowRef.current = new AMap.InfoWindow({
      isCustom: false,
      offset: new AMap.Pixel(0, -46),
      autoMove: true,
    });
  }

  // First photo as a thumbnail; blob photos need an object URL from IndexedDB.
  let photoSrc = null;
  const first = spot.photos?.[0];
  if (first?.kind === 'url') {
    photoSrc = first.value;
  } else if (first?.kind === 'blob') {
    try {
      const blob = await getPhoto(first.value);
      if (blob) {
        photoSrc = URL.createObjectURL(blob);
        objectUrlsRef.current.add(photoSrc);
      }
    } catch {
      photoSrc = null;
    }
  }

  // 이전 노드의 리스너를 먼저 떼고 새 노드로 교체한다.
  releaseInfoContent();
  activeInfoContent = buildInfoWindowContent(spot, photoSrc);
  infoWindowRef.current.setContent(activeInfoContent);
  infoWindowRef.current.open(map, marker.getPosition());
}
