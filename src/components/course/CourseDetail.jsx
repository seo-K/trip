import { useState } from 'react';
import { usePlanner } from '../../context/PlannerContext.jsx';
import { courseDays } from '../../data/courses.js';
import { dayFill } from '../../theme/themes.js';
import Panel from '../layout/Panel.jsx';
import Button from '../ui/Button.jsx';
import DayBadge from '../ui/DayBadge.jsx';
import AddCourseSheet from './AddCourseSheet.jsx';
import PlaceStop from './PlaceStop.jsx';
import styles from './Course.module.css';

export default function CourseDetail({ course }) {
  const { savedIds, openCourseList, openTrip } = usePlanner();
  const [adding, setAdding] = useState(false);

  const days = courseDays(course);
  const places = days.flat();
  const left = places.filter((place) => !savedIds.has(place.id)).length;

  const footer =
    left > 0 ? (
      <Button variant="primary" size="lg" block onClick={() => setAdding(true)}>
        {left === places.length ? '코스 전체 담기' : `남은 ${left}곳 담기`}
      </Button>
    ) : (
      <Button size="lg" block onClick={openTrip}>
        모두 담았습니다. 일정 보기
      </Button>
    );

  return (
    <>
      <Panel footer={footer}>
        <article>
          <button type="button" className={styles.back} onClick={openCourseList}>
            <span aria-hidden="true">‹</span> 추천 코스 목록
          </button>
          <h2 className={styles.title}>{course.name}</h2>
          {course.note && <p className={styles.note}>{course.note}</p>}

          {days.map((dayPlaces, dayIndex) => (
            <section key={dayPlaces[0].id} className={styles.day}>
              {days.length > 1 && (
                <h3>
                  <DayBadge color={dayFill(dayIndex)}>Day {dayIndex + 1}</DayBadge>
                </h3>
              )}
              <ol>
                {dayPlaces.map((place, i) => (
                  <PlaceStop
                    key={place.id}
                    place={place}
                    dayIndex={dayIndex}
                    number={i + 1}
                  />
                ))}
              </ol>
            </section>
          ))}
        </article>
      </Panel>
      {adding && <AddCourseSheet course={course} onClose={() => setAdding(false)} />}
    </>
  );
}
