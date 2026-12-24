import { useEffect, useRef } from 'react';
import { useMapInstance } from '../../amap/useMapInstance.js';
import { useMapOverlays } from '../../amap/useMapOverlays.js';
import { reverseGeocode } from '../../amap/geocode.js';
import { safely } from '../../amap/safely.js';
import { useMapControl } from '../../context/MapContext.jsx';
import styles from './MapView.module.css';

/** 지도가 그려지지 않으면(잘못된 키, 막힌 네트워크) 오프라인 지도로 넘길 때까지 기다리는 시간. */
const DRAW_TIMEOUT_MS = 12_000;

export default function AmapCanvas({ AMap, view, center, onMarkerClick, onFail }) {
  const containerRef = useRef(null);
  const { registerHandles, activeSpotId, pickMode, resolvePick } = useMapControl();
  const map = useMapInstance(containerRef, AMap, center);
  const handlesRef = useMapOverlays(map, AMap, view, { activeSpotId, onMarkerClick });

  useEffect(() => registerHandles(handlesRef), [registerHandles, handlesRef]);

  useEffect(() => {
    if (!map) return undefined;
    const timer = setTimeout(onFail, DRAW_TIMEOUT_MS);
    const done = () => clearTimeout(timer);
    map.on('complete', done);
    return done;
  }, [map, onFail]);

  /* Pick-on-map: one click resolves to coordinates + a reverse-geocoded address. */
  useEffect(() => {
    if (!map || !AMap || !pickMode) return undefined;

    const handleClick = async (e) => {
      const lng = e.lnglat.getLng();
      const lat = e.lnglat.getLat();
      const geo = await reverseGeocode(AMap, lng, lat);
      resolvePick({ lng, lat, address: geo?.address ?? '', name: geo?.name ?? '' });
    };

    map.on('click', handleClick);
    return () => safely(() => map.off('click', handleClick));
  }, [map, AMap, pickMode, resolvePick]);

  return <div ref={containerRef} className={styles.canvas} />;
}
