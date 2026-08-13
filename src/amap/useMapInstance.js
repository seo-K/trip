import { useEffect, useState } from 'react';

/** Beijing — a sensible default view before any spot has coordinates. */
const DEFAULT_CENTER = [116.397428, 39.90923];

/**
 * Creates the AMap.Map once the SDK is ready and the container node exists,
 * and destroys it on unmount.
 *
 * @param {React.RefObject<HTMLElement>} containerRef
 * @param {object|null} AMap
 * @returns {object|null} the map instance
 */
export function useMapInstance(containerRef, AMap) {
  const [map, setMap] = useState(null);

  useEffect(() => {
    if (!AMap || !containerRef.current) return undefined;

    const instance = new AMap.Map(containerRef.current, {
      zoom: 11,
      center: DEFAULT_CENTER,
      viewMode: '2D',
      resizeEnable: true,
    });

    instance.addControl(new AMap.ToolBar({ position: { top: '90px', right: '16px' } }));
    instance.addControl(new AMap.Scale());

    setMap(instance);

    return () => {
      instance.destroy();
      setMap(null);
    };
  }, [AMap, containerRef]);

  return map;
}
