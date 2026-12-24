import { usePlanner } from '../../context/PlannerContext.jsx';
import { useMapControl } from '../../context/MapContext.jsx';
import { useTrips } from '../../context/TripContext.jsx';
import { tripEndDate } from '../../data/models.js';
import { arrivalTime, recordDays } from '../../data/progress.js';
import { usePhotoUrls } from '../../data/usePhotoUrls.js';
import { dayFill } from '../../theme/themes.js';
import { formatDateRange, formatDayTitle } from '../../utils/date.js';
import PhotoRow from '../trip/PhotoRow.jsx';
import Button from '../ui/Button.jsx';
import styles from './RecordPage.module.css';

const NO_PHOTOS = [];

function Cover({ photo }) {
  const urls = usePhotoUrls(photo ? [photo] : NO_PHOTOS);
  if (!photo) return null;
  return <div className={styles.cover}>{urls[photo.id] && <img src={urls[photo.id]} alt="" />}</div>;
}

/** 다녀온 장소의 사진과 메모를 날짜별로 모아 본다. */
export default function RecordPage() {
  const { activeTrip } = useTrips();
  const { openTrip } = usePlanner();
  const { toggleSpot } = useMapControl();
  const days = recordDays(activeTrip);

  if (days.length === 0) {
    return (
      <section className={styles.empty}>
        <h2>아직 기록이 없습니다</h2>
        <p>일정에서 도착을 누르면 여기에 모입니다.</p>
        <Button variant="primary" size="lg" onClick={openTrip}>
          일정 보기
        </Button>
      </section>
    );
  }

  // 마지막 날의 마지막 사진을 표지로 쓴다. 날마다 표지가 바뀐다.
  const cover = days.flatMap(({ spots }) => spots.flatMap((spot) => spot.photos)).at(-1);

  return (
    <article className={styles.page}>
      <Cover photo={cover} />
      <header className={styles.header}>
        <h2>{activeTrip.name}</h2>
        <p>{formatDateRange(activeTrip.startDate, tripEndDate(activeTrip))}</p>
      </header>
      {days.map(({ day, spots }) => (
        <section key={day.id} className={styles.day}>
          <h3 className={styles.date} style={{ background: dayFill(day.dayIndex) }}>
            {formatDayTitle(day.date)}
          </h3>
          <ol>
            {spots.map((spot) => {
              const open = () => toggleSpot(spot.id);
              return (
                <li key={spot.id} className={styles.spot}>
                  <PhotoRow spot={spot} onOpen={open} large />
                  <button type="button" className={styles.caption} onClick={open}>
                    <span className={styles.line}>
                      <strong>{spot.name}</strong>
                      <span lang="zh-CN">{spot.nameLocal}</span>
                      <time>{arrivalTime(spot)}</time>
                    </span>
                    {spot.notes && <span className={styles.memo}>{spot.notes}</span>}
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </article>
  );
}
