import Sidebar from '../sidebar/Sidebar.jsx';
import MapView from '../map/MapView.jsx';
import UndoToast from '../ui/UndoToast.jsx';
import { usePlanner } from '../../context/PlannerContext.jsx';
import styles from './AppLayout.module.css';

/** 어떤 화면이냐에 따라 폰에서 지도의 자리가 달라진다. */
function viewName({ tab, editing }) {
  return tab === 'trip' && editing ? 'edit' : tab;
}

export default function AppLayout() {
  const planner = usePlanner();
  return (
    <div className={styles.appShell} data-view={viewName(planner)}>
      <aside className={styles.sidebar} aria-label="여행 계획">
        <Sidebar />
      </aside>
      <main className={styles.mapPane}>
        <MapView />
      </main>
      <UndoToast />
    </div>
  );
}
