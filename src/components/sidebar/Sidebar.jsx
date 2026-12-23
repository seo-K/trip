import { usePlanner } from '../../context/PlannerContext.jsx';
import { useTrips } from '../../context/TripContext.jsx';
import { countSpots } from '../../data/tripPlaces.js';
import CourseList from '../course/CourseList.jsx';
import CourseDetail from '../course/CourseDetail.jsx';
import TripPanel from './TripPanel.jsx';
import styles from './Sidebar.module.css';

export default function Sidebar() {
  const { activeTrip } = useTrips();
  const { tab, course, openTrip, openCourseList } = usePlanner();
  const spotCount = countSpots(activeTrip);

  const tabs = [
    { id: 'course', label: '추천 코스', open: openCourseList },
    { id: 'trip', label: '내 일정', count: spotCount, open: openTrip },
  ];

  return (
    <>
      <header className={styles.header}>
        <h1 className={styles.brand}>
          <span className={styles.brandMark} aria-hidden="true">
            ✈
          </span>
          쩌리바
        </h1>
        <nav className={styles.tabs} aria-label="화면 전환">
          {tabs.map(({ id, label, count, open }) => (
            <button
              key={id}
              type="button"
              className={styles.tab}
              aria-current={tab === id ? 'page' : undefined}
              onClick={open}
            >
              {label}
              {count > 0 && <span className={styles.tabCount}>{count}</span>}
            </button>
          ))}
        </nav>
      </header>

      {tab === 'trip' && <TripPanel />}
      {tab === 'course' && (course ? <CourseDetail course={course} /> : <CourseList />)}
    </>
  );
}
