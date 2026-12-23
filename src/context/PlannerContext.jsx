import { createContext, useContext, useMemo, useState } from 'react';
import { useTrips } from './TripContext.jsx';
import { useMapControl } from './MapContext.jsx';
import { loadTrips } from '../data/storage.js';
import { courseDays, getCourse } from '../data/courses.js';
import { PLACES } from '../data/places.js';
import { findTargetTrip, placeIdsIn, placesToMapSpots } from '../data/tripPlaces.js';

const PlannerContext = createContext(null);

/** 추천 장소가 준비된 도시. 도시가 늘면 도시 선택을 붙인다. */
const RECOMMENDED_CITY = 'shanghai';

/**
 * 어떤 화면(추천 코스, 내 일정)을 보고 있는지와, 그 화면이 지도에 그릴 내용을 정한다.
 */
export function PlannerProvider({ children }) {
  const { trips, activeTrip, activeTripId, orderedSpots } = useTrips();
  const { setActiveSpotId } = useMapControl();

  // 이미 일정이 있는 사용자는 자기 일정부터, 처음이면 추천 코스부터 보여준다.
  const [tab, setTab] = useState(() => (loadTrips().trips.length > 0 ? 'trip' : 'course'));
  const [courseId, setCourseId] = useState(null);

  const value = useMemo(() => {
    const course = getCourse(courseId);
    const show = (nextTab, nextCourseId) => {
      setTab(nextTab);
      setCourseId(nextCourseId);
      setActiveSpotId(null);
    };

    const isTrip = tab === 'trip';
    const cityId = course?.cityId ?? RECOMMENDED_CITY;
    const targetTrip = findTargetTrip(trips, activeTripId, cityId);
    const savedIds = placeIdsIn(targetTrip);
    const mapView = isTrip
      ? { key: `trip:${activeTrip?.id}`, spots: orderedSpots, showRoute: true }
      : {
          key: `course:${courseId}`,
          spots: placesToMapSpots(course ? courseDays(course) : [PLACES], savedIds),
          showRoute: Boolean(course),
        };

    return {
      tab,
      course,
      cityId,
      targetTrip,
      savedIds,
      mapView,
      openTrip: () => show('trip', null),
      openCourseList: () => show('course', null),
      openCourse: (id) => show('course', id),
    };
  }, [tab, courseId, trips, activeTrip, activeTripId, orderedSpots, setActiveSpotId]);

  return <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>;
}

export function usePlanner() {
  const ctx = useContext(PlannerContext);
  if (!ctx) throw new Error('usePlanner must be used within a PlannerProvider');
  return ctx;
}
