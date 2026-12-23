import { useEffect, useRef, useState, type RefObject } from 'react';
import { loadAmap } from '../lib/loadAmap';
import { createPin, highlightPin, overviewItems } from '../lib/mapPins';
import type { GcjCoord, NumberedPlace } from '../types/place';

const LOAD_TIMEOUT = 12_000;

const toLngLat = ([lng, lat]: GcjCoord): AMap.LngLat => [lng, lat];

interface AmapCallbacks {
  onReady: () => void;
  onFail: () => void;
}

export function useAmap(
  container: RefObject<HTMLDivElement | null>,
  items: NumberedPlace[],
  selectedId: string | null,
  { onReady, onFail }: AmapCallbacks,
) {
  const [map, setMap] = useState<AMap.Map | null>(null);
  const pins = useRef(new Map<string, HTMLAnchorElement>());
  const markers = useRef(new Map<string, AMap.Marker>());

  useEffect(() => {
    let active = true;
    let instance: AMap.Map | null = null;
    const fail = () => {
      if (active) onFail();
    };
    const timer = window.setTimeout(fail, LOAD_TIMEOUT);

    loadAmap()
      .then((api) => {
        if (!active || !container.current) return;
        instance = new api.Map(container.current, { zoom: 12, center: [121.4695, 31.22], viewMode: '2D' });
        instance.addControl(new api.ToolBar({ position: { top: '10px', right: '10px' } }));
        instance.addControl(new api.Geolocation({ position: 'RT', offset: [10, 90], zoomToAccuracy: true }));
        instance.on('complete', () => {
          window.clearTimeout(timer);
          if (active) onReady();
        });
        setMap(instance);
      })
      .catch(fail);

    return () => {
      active = false;
      window.clearTimeout(timer);
      instance?.destroy();
      setMap(null);
    };
  }, [container, onFail, onReady]);

  useEffect(() => {
    const api = window.AMap;
    if (!map || !api) return;

    items.forEach((item) => {
      const pin = createPin(item);
      pins.current.set(item.place.id, pin);
      // 장소 좌표가 이미 고덕 기준이므로 변환하지 않습니다.
      markers.current.set(
        item.place.id,
        new api.Marker({ position: toLngLat(item.place.coord), content: pin, anchor: 'center' }),
      );
    });
    const added = [...markers.current.values()];
    map.add(added);

    return () => {
      map.remove(added);
      pins.current.clear();
      markers.current.clear();
    };
  }, [items, map]);

  useEffect(() => {
    if (!map) return;
    highlightPin(pins.current, selectedId);

    const selected = items.find(({ place }) => place.id === selectedId);
    if (selected) {
      map.setZoomAndCenter(16, toLngLat(selected.place.coord), true);
      return;
    }
    const targets = overviewItems(items).flatMap(({ place }) => markers.current.get(place.id) ?? []);
    if (targets.length > 0) map.setFitView(targets, true, [44, 44, 44, 44], 15);
  }, [items, map, selectedId]);
}
