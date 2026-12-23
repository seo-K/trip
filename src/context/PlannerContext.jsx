import { createContext, useContext, useMemo, useState } from 'react';
import { useTrips } from './TripContext.jsx';
import { useMapControl } from './MapContext.jsx';
import { loadTrips } from '../data/storage.js';
import { courseDays, getCourse } from '../data/courses.js';
import { PLACE_CITY_IDS, placesInCity } from '../data/places.js';
import { findTargetTrip, placeIdsIn, placesToMapSpots } from '../data/tripPlaces.js';

const PlannerContext = createContext(null);

/** 보고 있던 여행의 도시부터 추천한다. 추천할 장소가 없는 도시면 첫 도시를 보여준다. */
function initialCityId() {
  const { trips, activeTripId } = loadTrips();
  const cityId = trips.find((trip) => trip.id === activeTripId)?.cityId;
  return PLACE_CITY_IDS.includes(cityId) ? cityId : PLACE_CITY_IDS[0];
}

/**
 * 어떤 화면(추천 코스, 내 일정)을 보고 있는지와, 그 화면이 지도에 그릴 내용을 정한다.
 */
export function PlannerProvider({ children }) {
  const { trips, activeTrip, activeTripId, orderedSpots } = useTrips();
  const { setActiveSpotId } = useMapControl();

  // 이미 일정이 있는 사용자는 자기 일정부터, 처음이면 추천 코스부터 보여준다.
  const [tab, setTab] = useState(() => (loadTrips().trips.length > 0 ? 'trip' : 'course'));
  const [courseId, setCourseId] = useState(null);
  const [cityId, setCityId] = useState(initialCityId);

  const value = useMemo(() => {
    const course = getCourse(courseId);
    const show = (nextTab, nextCourseId) => {
      setTab(nextTab);
      setCourseId(nextCourseId);
      setActiveSpotId(null);
    };

    const isTrip = tab === 'trip';
    const targetTrip = findTargetTrip(trips, activeTripId, cityId);
    const savedIds = placeIdsIn(targetTrip);
    const mapView = isTrip
      ? { key: `trip:${activeTrip?.id}`, spots: orderedSpots, showRoute: true }
      : {
          key: `course:${cityId}:${courseId}`,
          spots: course
            ? placesToMapSpots(courseDays(course), savedIds)
            : // 도시 전체는 핀이 많아 이름이 겹치므로 고른 핀만 이름을 보여준다.
              placesToMapSpots([placesInCity(cityId)], savedIds).map((spot) => ({
                ...spot,
                compact: true,
              })),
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
      selectCity: (id) => {
        setCityId(id);
        show('course', null);
      },
      openCourse: (id) => show('course', id),
    };
  }, [tab, courseId, cityId, trips, activeTrip, activeTripId, orderedSpots, setActiveSpotId]);

  return <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>;
}

export function usePlanner() {
  const ctx = useContext(PlannerContext);
  if (!ctx) throw new Error('usePlanner must be used within a PlannerProvider');
  return ctx;
}
