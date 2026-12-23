import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import { tripReducer, initialState } from './tripReducer.js';
import { loadTrips, saveTrips } from '../data/storage.js';
import { flattenSpots } from '../data/models.js';
import { migrateTrips } from '../data/migrate.js';

const TripContext = createContext(null);

export function TripProvider({ children }) {
  const [state, dispatch] = useReducer(tripReducer, initialState);
  const hydrated = useRef(false);

  // Load once on mount.
  useEffect(() => {
    const { trips, activeTripId } = loadTrips();
    // 저장된 데이터의 dayIndex/order가 어긋나 있을 수 있어 항상 정규화해서 넣는다.
    dispatch({ type: 'HYDRATE', trips: migrateTrips(trips), activeTripId });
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

  // 되돌릴 수 있는 마지막 변경. 알림이 닫히면 함께 사라진다.
  const [undoable, setUndoable] = useState(null);

  /** 변경하고 "실행 취소"가 있는 알림을 띄운다. */
  const dispatchWithUndo = useCallback(
    (action, message) => {
      setUndoable({ message, before: state });
      dispatch(action);
    },
    [state],
  );
  /** 되돌리기는 바로 전 변경에만 적용되므로, 다른 변경이 생기면 알림을 닫는다. */
  const dispatchChange = useCallback((action) => {
    setUndoable(null);
    dispatch(action);
  }, []);
  const dismissUndo = useCallback(() => setUndoable(null), []);
  const undo = useCallback(() => {
    if (undoable) dispatch({ type: 'HYDRATE', ...undoable.before });
    setUndoable(null);
  }, [undoable]);

  const value = useMemo(
    () => ({
      ...state,
      activeTrip,
      orderedSpots,
      dispatch: dispatchChange,
      dispatchWithUndo,
      undoMessage: undoable?.message ?? null,
      undo,
      dismissUndo,
    }),
    [state, activeTrip, orderedSpots, dispatchChange, dispatchWithUndo, undoable, undo, dismissUndo],
  );

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}

export function useTrips() {
  const ctx = useContext(TripContext);
  if (!ctx) throw new Error('useTrips must be used within a TripProvider');
  return ctx;
}
