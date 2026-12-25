import { useState } from 'react';
import { usePlanner } from '../../context/PlannerContext.jsx';
import { hasFixedEnd, suggestDays } from '../../data/coursePlan.js';
import { courseDays } from '../../data/courses.js';
import { countVisits } from '../../data/visit.js';
import { formatShortDate } from '../../utils/date.js';
import ActionButton from '../ui/ActionButton.jsx';
import Sheet from '../ui/Sheet.jsx';
import SheetHeader from '../ui/SheetHeader.jsx';
import StartDateForm from './StartDateForm.jsx';
import { usePlaceActions } from './usePlaceActions.js';
import styles from './AddCourseSheet.module.css';

const NEW_DAY = 'new';

function dayLabel(day) {
  const count = countVisits(day);
  const parts = [`Day ${day.dayIndex + 1}`, formatShortDate(day.date), count > 0 ? `${count}곳 있음` : '장소 없음'];
  return parts.filter(Boolean).join(' · ');
}

/** 코스의 하루하루를 여행의 어느 날에 담을지 고른다. */
function DayForm({ trip, parts, onSubmit }) {
  const { today } = usePlanner();
  const [dayIds, setDayIds] = useState(() => suggestDays(trip, parts.length, today));
  const fixed = hasFixedEnd(trip);

  const change = (index, value) =>
    setDayIds((ids) => ids.map((id, i) => (i === index ? (value === NEW_DAY ? null : value) : id)));

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(dayIds);
  };

  return (
    <form className={styles['add-course']} onSubmit={handleSubmit}>
      <ol className={styles['add-course__list']}>
        {parts.map(({ number, places }, i) => (
          <li key={number}>
            <label className={styles['add-course__day']}>
              <span className={styles['add-course__places']}>{places.map(({ name }) => name).join(', ')}</span>
              <select
                className={styles['add-course__select']}
                value={dayIds[i] ?? NEW_DAY}
                onChange={(event) => change(i, event.target.value)}
              >
                {trip.days.map((day) => (
                  <option key={day.id} value={day.id}>
                    {dayLabel(day)}
                  </option>
                ))}
                {!fixed && <option value={NEW_DAY}>새 날 추가</option>}
              </select>
            </label>
          </li>
        ))}
      </ol>
      <ActionButton look="fill" type="submit">
        담기
      </ActionButton>
    </form>
  );
}

/** 코스를 담기 전에 날짜를 고르는 창. 담을 여행이 없으면 출발일을 묻는다. */
export default function AddCourseSheet({ course, onClose }) {
  const { targetTrip, savedIds } = usePlanner();
  const { addCourse } = usePlaceActions();
  const title = targetTrip ? '어느 날에 담을까요?' : '새 여행 만들기';

  // 이미 모두 담은 날은 묻지 않는다. 남은 날의 순서는 ADD_COURSE의 dayIds와 같아야 한다.
  const parts = courseDays(course)
    .map((places, i) => ({ number: i + 1, places: places.filter(({ id }) => !savedIds.has(id)) }))
    .filter(({ places }) => places.length > 0);

  return (
    <Sheet label={title} onClose={onClose}>
      <SheetHeader title={title} onClose={onClose} />
      {targetTrip ? (
        <DayForm trip={targetTrip} parts={parts} onSubmit={(dayIds) => addCourse(course, { dayIds })} />
      ) : (
        <StartDateForm onPick={(startDate) => addCourse(course, { startDate })} />
      )}
    </Sheet>
  );
}
