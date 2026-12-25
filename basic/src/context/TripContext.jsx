import { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import { tripReducer, initialState } from './tripReducer.js';
import { loadTrips, saveTrips, watchTrips } from '../data/storage.js';
import { flattenSpots } from '../data/models.js';

const TripContext = createContext(null);

export function TripProvider({ children }) {
  const [state, dispatch] = useReducer(tripReducer, initialState);
  // 저장소에 있는 것과 같은 상태. 읽기만 한 내용은 다시 쓰지 않는다.
  const storedRef = useRef(null);
  const activeIdRef = useRef(null);
  activeIdRef.current = state.activeTripId;

  // Load once on mount.
  useEffect(() => {
    const { trips, activeTripId } = loadTrips();
    storedRef.current = { trips, activeTripId };
    dispatch({ type: 'HYDRATE', trips, activeTripId });
  }, []);

  // 다른 탭이나 새 쩌리바에서 고친 일정을 받아온다.
  useEffect(
    () =>
      watchTrips((trips) => {
        const isKept = trips.some(({ id }) => id === activeIdRef.current);
        const activeTripId = isKept ? activeIdRef.current : (trips[0]?.id ?? null);
        storedRef.current = { trips, activeTripId };
        dispatch({ type: 'HYDRATE', trips, activeTripId });
      }),
    [],
  );

  // Persist on every change — but not before hydration, or we'd overwrite
  // saved trips with the empty initial state on first paint.
  useEffect(() => {
    const stored = storedRef.current;
    if (!stored || state === initialState) return;
    if (stored.trips === state.trips && stored.activeTripId === state.activeTripId) return;
    if (saveTrips(state.trips, state.activeTripId)) storedRef.current = state;
  }, [state]);

  const activeTrip = useMemo(
    () => state.trips.find((t) => t.id === state.activeTripId) ?? null,
    [state.trips, state.activeTripId],
  );

  // The ordered, mappable spot list that drives markers and the route polyline.
  const orderedSpots = useMemo(() => flattenSpots(activeTrip), [activeTrip]);

  const value = useMemo(
    () => ({ ...state, activeTrip, orderedSpots, dispatch }),
    [state, activeTrip, orderedSpots],
  );

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}

export function useTrips() {
  const ctx = useContext(TripContext);
  if (!ctx) throw new Error('useTrips must be used within a TripProvider');
  return ctx;
}
