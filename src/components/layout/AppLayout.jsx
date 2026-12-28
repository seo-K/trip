import { useEffect, useRef, useState } from 'react';
import { useMapControl } from '../../context/MapContext.jsx';
import { usePlanner } from '../../context/PlannerContext.jsx';
import { useTrips } from '../../context/TripContext.jsx';
import Sidebar from '../sidebar/Sidebar.jsx';
import MapView from '../map/MapView.jsx';
import SaveNotice from '../ui/SaveNotice.jsx';
import UndoToast from '../ui/UndoToast.jsx';
import { useMapPull } from './useMapPull.js';
import styles from './AppLayout.module.css';

/** 어떤 화면이냐에 따라 폰에서 지도의 자리가 달라진다. */
function viewName({ tab, editing }, hasTrip) {
  if (tab === 'trip' && !hasTrip) return 'start';
  return tab === 'trip' && editing ? 'edit' : tab;
}

export default function AppLayout() {
  const { activeTrip } = useTrips();
  const view = viewName(usePlanner(), Boolean(activeTrip));
  const { fitAll, activeSpotId, setActiveSpotId, pickMode } = useMapControl();
  const [mapOpen, setMapOpen] = useState(false);
  const sidebarRef = useRef(null);

  const canOpen = view === 'trip' || view === 'course';
  // 지도에서 위치를 고를 때도 지도를 펼친다.
  const open = pickMode || (canOpen && mapOpen);
  const toggleMap = (next) => {
    if (next) setActiveSpotId(null);
    setMapOpen(next);
  };
  const pulled = useMapPull(sidebarRef, { enabled: canOpen && !pickMode, open, onChange: toggleMap });

  useEffect(() => setMapOpen(false), [view]);

  // 추천 코스는 장소 설명이 목록 안에서 펼쳐지므로, 핀을 누르면 목록을 다시 보여준다.
  useEffect(() => {
    if (view === 'course' && activeSpotId) setMapOpen(false);
  }, [view, activeSpotId]);

  /** 지도 크기가 다 바뀌면 경로가 모두 보이게 다시 맞춘다. */
  const handleResized = (event) => {
    if (event.target === event.currentTarget && event.propertyName === 'height') fitAll();
  };

  return (
    <div
      className={styles.appShell}
      data-view={view}
      data-map={open ? 'open' : undefined}
      data-pulling={pulled !== null || undefined}
      style={{ '--map-pull': `${pulled ?? 0}px` }}
    >
      <main ref={sidebarRef} className={styles.sidebar}>
        {canOpen && (
          <button
            type="button"
            className={styles.grip}
            aria-expanded={!open}
            aria-label={open ? '목록 보기' : '지도 크게 보기'}
            onClick={() => {
              window.scrollTo(0, 0);
              toggleMap(!open);
            }}
          >
            <span className={styles.gripBar} />
          </button>
        )}
        <Sidebar />
      </main>
      <section className={styles.mapPane} aria-label="지도" onTransitionEnd={handleResized}>
        <MapView />
      </section>
      <UndoToast />
      <SaveNotice />
    </div>
  );
}
