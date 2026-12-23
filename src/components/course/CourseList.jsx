import { usePlanner } from '../../context/PlannerContext.jsx';
import { COURSES, courseDays } from '../../data/courses.js';
import { PLACES } from '../../data/places.js';
import { getCity } from '../../data/cities.js';
import Panel from '../layout/Panel.jsx';
import CourseThumb from './CourseThumb.jsx';
import PlaceStop from './PlaceStop.jsx';
import styles from './Course.module.css';

const MAX_NAMES = 4;

function summarize(places) {
  const names = places.slice(0, MAX_NAMES).map((place) => place.name).join(', ');
  const rest = places.length - MAX_NAMES;
  return rest > 0 ? `${names} 외 ${rest}곳` : names;
}

export default function CourseList() {
  const { cityId, openCourse } = usePlanner();
  const courses = COURSES.filter((course) => course.cityId === cityId);
  const places = PLACES.filter((place) => place.cityId === cityId);

  return (
    <Panel>
      <section>
        <h2 className={styles.title}>{getCity(cityId).name} 추천 코스</h2>
        <p className={styles.lead}>
          {courses.some((course) => course.isSample) && '지금은 예시 코스입니다. '}
          코스를 누르면 지도에서 미리 볼 수 있습니다.
        </p>
        <ul className={styles.list}>
          {courses.map((course) => {
            const days = courseDays(course);
            return (
              <li key={course.id}>
                <button type="button" className={styles.card} onClick={() => openCourse(course.id)}>
                  <CourseThumb cityId={cityId} days={days} />
                  <span className={styles.cardName}>{course.name}</span>
                  <span className={styles.cardPlaces}>{summarize(days.flat())}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={styles.next}>
        <h2 className={styles.subtitle}>장소만 골라 담기</h2>
        <ol>
          {places.map((place, i) => (
            <PlaceStop key={place.id} place={place} number={i + 1} />
          ))}
        </ol>
      </section>
    </Panel>
  );
}
