import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

/**
 * Bridges the map pane and the sidebar: the sidebar needs to focus a marker and
 * to receive map clicks (pick-a-location), while the map instance itself lives
 * in MapView. Handles are stored in a ref so registering them doesn't re-render.
 */
const MapContext = createContext(null);

export function MapControlProvider({ children }) {
  const handlesRef = useRef(null); // 지금 화면에 있는 지도의 { focusSpot, fitAll } ref

  // Pick-on-map mode. When armed, the next map click resolves this callback.
  const [pickMode, setPickMode] = useState(false);
  const pickCallbackRef = useRef(null);
  const [activeSpotId, setActiveSpotId] = useState(null);

  /** 지도가 바뀌면(고덕 ↔ 오프라인) 새 지도의 조작 함수로 바꾼다. */
  const registerHandles = useCallback((mapHandlesRef) => {
    handlesRef.current = mapHandlesRef;
    return () => {
      if (handlesRef.current === mapHandlesRef) handlesRef.current = null;
    };
  }, []);

  // 화면이 닫힐 때 정리하는 데 쓰이므로, 상태가 바뀌어도 같은 함수여야 한다.
  const cancelPick = useCallback(() => {
    pickCallbackRef.current = null;
    setPickMode(false);
  }, []);

  const value = useMemo(
    () => ({
      registerHandles,
      fitAll: () => handlesRef.current?.current.fitAll(),

      /** 목록에서 장소를 누르면 펼치고 지도를 옮기고, 다시 누르면 접는다. */
      toggleSpot: (id) => {
        const next = activeSpotId === id ? null : id;
        setActiveSpotId(next);
        if (next) handlesRef.current?.current.focusSpot(next);
      },

      activeSpotId,
      setActiveSpotId,

      pickMode,
      /** Arms pick-on-map; `onPick({lng, lat, address, name})` fires once. */
      startPick: (onPick) => {
        pickCallbackRef.current = onPick;
        setPickMode(true);
      },
      cancelPick,
      /** Called by MapView when the user clicks the map in pick mode. */
      resolvePick: (result) => {
        const cb = pickCallbackRef.current;
        pickCallbackRef.current = null;
        setPickMode(false);
        cb?.(result);
      },
    }),
    [registerHandles, cancelPick, pickMode, activeSpotId],
  );

  return <MapContext.Provider value={value}>{children}</MapContext.Provider>;
}

export function useMapControl() {
  const ctx = useContext(MapContext);
  if (!ctx) throw new Error('useMapControl must be used within a MapControlProvider');
  return ctx;
}
