import { usePlanner } from '../../context/PlannerContext.jsx';
import { getCity } from '../../data/cities.js';
import { COURSES, courseDays } from '../../data/courses.js';
import { PLACE_CITY_IDS } from '../../data/places.js';
import CourseThumb from '../course/CourseThumb.jsx';
import ActionButton from '../ui/ActionButton.jsx';
import Icon from '../ui/Icon.jsx';
import styles from './StartPage.module.css';

const SHOWN_CITIES = PLACE_CITY_IDS.slice(0, 2).map((id) => getCity(id).name).join(', ');
const COURSE_NOTE = `${SHOWN_CITIES} 등 ${PLACE_CITY_IDS.length}개 도시`;

/** 시작하는 방법 하나. children은 글자 위에 놓는 그림이다. */
function StartCard({ icon, name, note, modifier, onClick, children }) {
  return (
    <li>
      <button
        type="button"
        className={`${styles['start-card']} ${styles[`start-card--${modifier}`]}`}
        onClick={onClick}
      >
        {children && <span className={styles['start-card__thumb']}>{children}</span>}
        <span className={styles['start-card__body']}>
          <Icon name={icon} size={26} />
          <span className={styles['start-card__text']}>
            <strong className={styles['start-card__name']}>{name}</strong>
            <span className={styles['start-card__note']}>{note}</span>
          </span>
          <Icon name="forward" size={20} weight={2.2} />
        </span>
      </button>
    </li>
  );
}

/** 여행이 하나도 없을 때의 일정 화면. 폰에서는 지도 없이 이 화면만 나온다. */
export function StartPage({ onCreate, onImport }) {
  const { cityId, openCourseList } = usePlanner();
  const course = COURSES.find((item) => item.cityId === cityId) ?? COURSES[0];

  return (
    <section className={styles['start-page']}>
      <h2 className={styles['start-page__title']}>아직 여행이 없어요</h2>
      <ul className={styles['start-page__list']}>
        <StartCard
          icon="edit"
          name="직접 짜기"
          note="도시와 날짜부터 정하기"
          modifier="fill"
          onClick={onCreate}
        />
        <StartCard
          icon="course"
          name="추천 코스 고르기"
          note={COURSE_NOTE}
          modifier="outline"
          onClick={openCourseList}
        >
          <CourseThumb cityId={course.cityId} days={courseDays(course)} />
        </StartCard>
      </ul>
      <button type="button" className={styles['start-page__import']} onClick={onImport}>
        쓰던 일정 불러오기
      </button>
    </section>
  );
}

/** 여행은 있지만 담은 장소가 없을 때. */
export function EmptyTrip({ onAdd }) {
  const { openCourseList } = usePlanner();
  return (
    <section className={styles['empty-trip']} data-list>
      <h2 className={styles['empty-trip__title']}>아직 담은 장소가 없어요</h2>
      <ActionButton look="fill" onClick={onAdd}>
        장소 넣기
      </ActionButton>
      <ActionButton onClick={openCourseList}>추천 코스에서 담기</ActionButton>
    </section>
  );
}
