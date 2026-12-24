import { useEffect, useState } from 'react';
import { safely } from './safely.js';

/**
 * Creates the AMap.Map once the SDK is ready and the container node exists,
 * and destroys it on unmount.
 *
 * @param {React.RefObject<HTMLElement>} containerRef
 * @param {object|null} AMap
 * @param {[number, number]} center  좌표가 있는 장소가 없을 때 보여줄 위치
 * @returns {object|null} the map instance
 */
export function useMapInstance(containerRef, AMap, center) {
  const [map, setMap] = useState(null);
  const [initialCenter] = useState(center);

  useEffect(() => {
    if (!AMap || !containerRef.current) return undefined;

    const instance = new AMap.Map(containerRef.current, {
      zoom: 11,
      center: initialCenter,
      viewMode: '2D',
      // 고덕의 연한 초록 지도. 파란 물과 주황 도로가 핀보다 튀지 않게 한다.
      mapStyle: 'amap://styles/fresh',
      resizeEnable: true,
    });

    instance.addControl(new AMap.ToolBar({ position: { top: '16px', right: '16px' } }));
    instance.addControl(new AMap.Scale());
    // 폰에서는 확대 버튼이 없고, 위쪽에 여행 이름과 버튼이 있다.
    const offset = window.matchMedia('(max-width: 860px)').matches ? [12, 62] : [16, 96];
    instance.addControl(new AMap.Geolocation({ position: 'RT', offset, zoomToAccuracy: true }));

    setMap(instance);

    return () => {
      safely(() => instance.destroy());
      setMap(null);
    };
  }, [AMap, containerRef, initialCenter]);

  return map;
}
