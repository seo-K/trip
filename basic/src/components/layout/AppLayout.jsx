import Sidebar from '../sidebar/Sidebar.jsx';
import MapView from '../map/MapView.jsx';
import styles from './AppLayout.module.css';

export default function AppLayout() {
  return (
    <div className={styles.appShell}>
      <aside className={styles.sidebar}>
        <Sidebar />
      </aside>
      <main className={styles.mapPane}>
        <MapView />
      </main>
    </div>
  );
}
