import { createContext, useContext, useMemo, useRef, useState } from 'react';

/**
 * Bridges the map pane and the sidebar: the sidebar needs to focus a marker and
 * to receive map clicks (pick-a-location), while the map instance itself lives
 * in MapView. Handles are stored in a ref so registering them doesn't re-render.
 */
const MapContext = createContext(null);

export function MapControlProvider({ children }) {
  const handlesRef = useRef({ focusSpot: null, fitAll: null });

  // Pick-on-map mode. When armed, the next map click resolves this callback.
  const [pickMode, setPickMode] = useState(false);
  const pickCallbackRef = useRef(null);
  const [activeSpotId, setActiveSpotId] = useState(null);

  const value = useMemo(
    () => ({
      registerHandles: (handles) => {
        handlesRef.current = handles;
      },
      focusSpot: (id) => {
        setActiveSpotId(id);
        handlesRef.current.focusSpot?.(id);
      },
      fitAll: () => handlesRef.current.fitAll?.(),

      activeSpotId,
      setActiveSpotId,

      pickMode,
      /** Arms pick-on-map; `onPick({lng, lat, address, name})` fires once. */
      startPick: (onPick) => {
        pickCallbackRef.current = onPick;
        setPickMode(true);
      },
      cancelPick: () => {
        pickCallbackRef.current = null;
        setPickMode(false);
      },
      /** Called by MapView when the user clicks the map in pick mode. */
      resolvePick: (result) => {
        const cb = pickCallbackRef.current;
        pickCallbackRef.current = null;
        setPickMode(false);
        cb?.(result);
      },
    }),
    [pickMode, activeSpotId],
  );

  return <MapContext.Provider value={value}>{children}</MapContext.Provider>;
}

export function useMapControl() {
  const ctx = useContext(MapContext);
  if (!ctx) throw new Error('useMapControl must be used within a MapControlProvider');
  return ctx;
}
