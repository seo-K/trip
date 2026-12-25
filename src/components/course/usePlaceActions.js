import { useCallback } from 'react';
import { useTrips } from '../../context/TripContext.jsx';
import { usePlanner } from '../../context/PlannerContext.jsx';
import { useSpotRemoval } from '../sidebar/useSpotRemoval.js';

/** 추천 장소와 코스를 일정에 담고 빼는 동작. */
export function usePlaceActions() {
  const { dispatchWithUndo } = useTrips();
  const remove = useSpotRemoval();
  const { cityId, targetTrip, savedIds, openTrip } = usePlanner();

  /**
   * 코스를 통째로 담는다. 담을 여행이 있으면 dayIds(하루하루를 담을 날), 없으면 startDate(새 여행의
   * 출발일, 미정이면 null)를 받는다.
   */
  const addCourse = useCallback(
    (course, { dayIds, startDate }) => {
      const count = new Set(course.days.flat().filter((id) => !savedIds.has(id))).size;
      dispatchWithUndo(
        {
          type: 'ADD_COURSE',
          tripId: targetTrip?.id,
          cityId: course.cityId,
          days: course.days,
          dayIds,
          startDate,
        },
        targetTrip ? `"${targetTrip.name}"에 ${count}곳을 담았습니다` : `새 여행에 ${count}곳을 담았습니다`,
      );
      openTrip();
    },
    [dispatchWithUndo, targetTrip, savedIds, openTrip],
  );

  /** 날을 고르지 않으면 새 날에 담는다. 담을 여행이 없으면 startDate에 떠나는 여행부터 만든다. */
  const addPlace = useCallback(
    (place, { day, startDate } = {}) => {
      const action = targetTrip
        ? { type: 'ADD_PLACE', tripId: targetTrip.id, dayId: day?.id, placeId: place.id }
        : { type: 'ADD_COURSE', cityId, days: [[place.id]], startDate };
      const dayNumber = day ? day.dayIndex + 1 : (targetTrip?.days.length ?? 0) + 1;
      dispatchWithUndo(action, `Day ${dayNumber}에 ${place.name} 담기 완료`);
    },
    [dispatchWithUndo, targetTrip, cityId],
  );

  /** 담은 장소를 다시 뺀다. */
  const removePlace = (place) =>
    remove({
      name: place.name,
      spots: targetTrip.days.flatMap((day) => day.spots).filter((s) => s.placeId === place.id),
      action: { type: 'REMOVE_PLACE', tripId: targetTrip.id, placeId: place.id },
    });

  return { addCourse, addPlace, removePlace };
}
