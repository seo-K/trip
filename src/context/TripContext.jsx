import { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import { tripReducer, initialState } from './tripReducer.js';
import { loadTrips, saveTrips } from '../data/storage.js';
import { flattenSpots } from '../data/models.js';

const TripContext = createContext(null);

export function TripProvider({ children }) {
  const [state, dispatch] = useReducer(tripReducer, initialState);
  const hydrated = useRef(false);

  // Load once on mount.
  useEffect(() => {
    const { trips, activeTripId } = loadTrips();
    dispatch({ type: 'HYDRATE', trips, activeTripId });
    hydrated.current = true;
  }, []);

  // Persist on every change — but not before hydration, or we'd overwrite
  // saved trips with the empty initial state on first paint.
  useEffect(() => {
    if (!hydrated.current) return;
    saveTrips(state.trips, state.activeTripId);
  }, [state.trips, state.activeTripId]);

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
