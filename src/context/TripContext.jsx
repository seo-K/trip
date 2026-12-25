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
import { loadTrips, saveTrips, watchTrips } from '../data/storage.js';
import { flattenSpots } from '../data/models.js';

const TripContext = createContext(null);

/** 첫 화면부터 저장된 일정과 테마로 그린다. */
function readSavedState() {
  const { trips, activeTripId, damaged } = loadTrips();
  return { state: { ...initialState, trips, activeTripId }, damaged };
}

export function TripProvider({ children }) {
  const [saved] = useState(readSavedState);
  const [state, dispatch] = useReducer(tripReducer, saved.state);
  const [damagedOriginal, setDamagedOriginal] = useState(saved.damaged);
  const [saveFailed, setSaveFailed] = useState(false);

  // 저장소에 있는 것과 같은 상태. 읽기만 한 내용을 다시 쓰면 다른 탭의 변경을 덮을 수 있다.
  const storedRef = useRef(saved.state);

  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  });

  const save = useCallback(() => {
    const ok = saveTrips(state.trips, state.activeTripId);
    if (ok) storedRef.current = state;
    setSaveFailed(!ok);
  }, [state]);

  useEffect(() => {
    const { trips, activeTripId } = storedRef.current;
    if (trips !== state.trips || activeTripId !== state.activeTripId) save();
  }, [state, save]);

  const activeTrip = useMemo(
    () => state.trips.find((t) => t.id === state.activeTripId) ?? null,
    [state.trips, state.activeTripId],
  );

  // The ordered, mappable spot list that drives markers and the route polyline.
  const orderedSpots = useMemo(() => flattenSpots(activeTrip), [activeTrip]);

  // 되돌릴 수 있는 마지막 변경. 알림이 닫히면 함께 사라진다.
  const [undoable, setUndoable] = useState(null);

  /**
   * 변경하고 "실행 취소"가 있는 알림을 띄운다.
   * 폰에서 다음에 누를 버튼이 화면 아래에 있으면 position을 'top'으로 준다.
   */
  const dispatchWithUndo = useCallback(
    (action, message, position = 'bottom') => {
      setUndoable({ message, position, before: state });
      dispatch(action);
    },
    [state],
  );
  /** 되돌리기는 바로 전 변경에만 적용되므로, 다른 변경이 생기면 알림을 닫는다. */
  const dispatchChange = useCallback((action) => {
    setUndoable(null);
    dispatch(action);
  }, []);
  // 다른 탭에서 고친 일정을 받아온다. 보고 있던 여행은 그대로 둔다.
  useEffect(
    () =>
      watchTrips((trips) => {
        const { activeTripId } = stateRef.current;
        const isKept = trips.some(({ id }) => id === activeTripId);
        const next = { trips, activeTripId: isKept ? activeTripId : (trips[0]?.id ?? null) };
        storedRef.current = next;
        setSaveFailed(false);
        dispatchChange({ type: 'HYDRATE', ...next });
      }),
    [dispatchChange],
  );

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
      undoPosition: undoable?.position,
      undo,
      dismissUndo,
      saveFailed,
      retrySave: save,
      damagedOriginal,
      dismissDamaged: () => setDamagedOriginal(null),
    }),
    [
      state,
      activeTrip,
      orderedSpots,
      dispatchChange,
      dispatchWithUndo,
      undoable,
      undo,
      dismissUndo,
      saveFailed,
      save,
      damagedOriginal,
    ],
  );

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}

export function useTrips() {
  const ctx = useContext(TripContext);
  if (!ctx) throw new Error('useTrips must be used within a TripProvider');
  return ctx;
}
