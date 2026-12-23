import Sidebar from '../sidebar/Sidebar.jsx';
import MapView from '../map/MapView.jsx';
import UndoToast from '../ui/UndoToast.jsx';
import styles from './AppLayout.module.css';

export default function AppLayout() {
  return (
    <div className={styles.appShell}>
      <aside className={styles.sidebar} aria-label="여행 계획">
        <Sidebar />
      </aside>
      <main className={styles.mapPane}>
        <MapView />
        <UndoToast />
      </main>
    </div>
  );
}
