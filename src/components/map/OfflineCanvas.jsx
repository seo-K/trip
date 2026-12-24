import { useEffect, useRef } from 'react';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useMapControl } from '../../context/MapContext.jsx';
import { useOfflineMap } from '../../offline/useOfflineMap.js';
import styles from './MapView.module.css';

/** MapLibre가 커서 필요할 때만 불러온다 (MapView에서 lazy). */
export default function OfflineCanvas({ mapId, view, center, onMarkerClick }) {
  const containerRef = useRef(null);
  const { registerHandles, activeSpotId } = useMapControl();
  const { state, handlesRef } = useOfflineMap(containerRef, view, {
    mapId,
    center,
    activeSpotId,
    onMarkerClick,
  });

  useEffect(() => registerHandles(handlesRef), [registerHandles, handlesRef]);

  return (
    <>
      <div ref={containerRef} className={styles.canvas} />
      {state === 'failed' && (
        <p className={styles.message}>
          지도를 불러오지 못했습니다. 인터넷에 연결된 상태에서 "오프라인에서 보기"를 저장해 주세요.
        </p>
      )}
    </>
  );
}
