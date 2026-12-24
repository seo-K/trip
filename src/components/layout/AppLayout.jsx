import { useEffect, useRef, useState } from 'react';
import { useMapControl } from '../../context/MapContext.jsx';
import { usePlanner } from '../../context/PlannerContext.jsx';
import Sidebar from '../sidebar/Sidebar.jsx';
import MapView from '../map/MapView.jsx';
import UndoToast from '../ui/UndoToast.jsx';
import { useMapPull } from './useMapPull.js';
import styles from './AppLayout.module.css';

/** 어떤 화면이냐에 따라 폰에서 지도의 자리가 달라진다. */
function viewName({ tab, editing }) {
  return tab === 'trip' && editing ? 'edit' : tab;
}

export default function AppLayout() {
  const view = viewName(usePlanner());
  const { fitAll } = useMapControl();
  const [mapOpen, setMapOpen] = useState(false);
  const sidebarRef = useRef(null);

  const canOpen = view === 'trip' || view === 'course';
  const open = canOpen && mapOpen;
  const pulled = useMapPull(sidebarRef, { enabled: canOpen, open, onChange: setMapOpen });

  useEffect(() => setMapOpen(false), [view]);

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
      <aside ref={sidebarRef} className={styles.sidebar} aria-label="여행 계획">
        {canOpen && (
          <button
            type="button"
            className={styles.grip}
            aria-expanded={!open}
            aria-label={open ? '목록 보기' : '지도 크게 보기'}
            onClick={() => {
              window.scrollTo(0, 0);
              setMapOpen(!open);
            }}
          >
            <span className={styles.gripBar} />
          </button>
        )}
        <Sidebar />
      </aside>
      <main className={styles.mapPane} onTransitionEnd={handleResized}>
        <MapView />
      </main>
      <UndoToast />
    </div>
  );
}
