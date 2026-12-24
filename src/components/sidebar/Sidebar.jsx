import { useLayoutEffect, useState } from 'react';
import { useMapControl } from '../../context/MapContext.jsx';
import { usePlanner } from '../../context/PlannerContext.jsx';
import { useTrips } from '../../context/TripContext.jsx';
import { findSpot } from '../../data/progress.js';
import { dayFill } from '../../theme/themes.js';
import CourseDetail from '../course/CourseDetail.jsx';
import CourseList from '../course/CourseList.jsx';
import RecordPage from '../record/RecordPage.jsx';
import DriverCard from '../trip/DriverCard.jsx';
import SpotSheet from '../trip/SpotSheet.jsx';
import TripPage from '../trip/TripPage.jsx';
import Icon from '../ui/Icon.jsx';
import styles from './Sidebar.module.css';

export default function Sidebar() {
  const { activeTrip } = useTrips();
  const { tab, course, editing, openTrip, openRecord, openCourseList } = usePlanner();
  const { activeSpotId, setActiveSpotId } = useMapControl();
  const [shown, setShown] = useState(null);

  // 폰에서는 화면 전체가 스크롤되므로 화면이 바뀌면 맨 위부터 보여준다.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [tab, editing]);

  const tabs = [
    { id: 'trip', label: '일정', open: openTrip },
    { id: 'record', label: '기록', open: openRecord },
    { id: 'course', label: '추천 코스', open: openCourseList },
  ];

  // 목록이나 지도에서 고른 장소는 창으로 연다. 편집 중에는 목록에서 바로 고친다.
  const picked = tab !== 'course' && !editing ? findSpot(activeTrip, activeSpotId) : null;

  const show = (spot, isLodging = spot === activeTrip.lodging) => {
    const dayIndex = findSpot(activeTrip, spot.id)?.day.dayIndex;
    setShown({ spot, color: isLodging ? 'var(--color-second)' : dayFill(dayIndex) });
  };

  return (
    <>
      <header className={styles.header}>
        <h1 className={styles.brand}>쩌리바</h1>
        <nav className={styles.tabs} aria-label="화면 전환">
          {tabs.map(({ id, label, open }) => (
            <button
              key={id}
              type="button"
              className={styles.tab}
              aria-current={tab === id ? 'page' : undefined}
              onClick={open}
            >
              <Icon name={id} className={styles.icon} weight={tab === id ? 2.3 : 1.7} />
              {label}
            </button>
          ))}
        </nav>
      </header>

      {tab === 'trip' && <TripPage onShow={show} />}
      {tab === 'record' && <RecordPage />}
      {tab === 'course' && (course ? <CourseDetail course={course} /> : <CourseList />)}

      {picked && (
        <SpotSheet
          key={picked.spot.id}
          trip={activeTrip}
          day={picked.day}
          spot={picked.spot}
          onShow={() => show(picked.spot)}
          onClose={() => setActiveSpotId(null)}
        />
      )}
      {shown && <DriverCard {...shown} onClose={() => setShown(null)} />}
    </>
  );
}
