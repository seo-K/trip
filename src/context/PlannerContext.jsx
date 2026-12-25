import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useTrips } from './TripContext.jsx';
import { useMapControl } from './MapContext.jsx';
import { isAirport } from '../booking/flightNote.js';
import { courseDays, getCourse } from '../data/courses.js';
import { PLACE_CITY_IDS, placesInCity } from '../data/places.js';
import { dayProgress, findSpot, initialDayIndex, tripPhase } from '../data/progress.js';
import { findTargetTrip, placeIdsIn, placesToMapSpots } from '../data/tripPlaces.js';
import { getTheme } from '../theme/themes.js';
import { useThemeVars } from '../theme/useThemeVars.js';
import { useToday } from '../utils/useToday.js';

const PlannerContext = createContext(null);

/** 추천 코스 화면의 지도. 코스를 고르지 않았으면 도시의 장소를 모두 보여준다. */
function courseMapView({ course, cityId, savedIds }) {
  if (course) {
    return {
      key: `course:${cityId}:${course.id}`,
      spots: placesToMapSpots(courseDays(course), savedIds),
      showRoute: true,
    };
  }
  // 도시 전체는 핀이 많아 이름이 겹치므로 고른 핀만 이름을 보여준다.
  const spots = placesToMapSpots([placesInCity(cityId)], savedIds);
  return {
    key: `course:${cityId}`,
    spots: spots.map((spot) => ({ ...spot, compact: true })),
    showRoute: false,
  };
}

/** 편집할 때의 지도. 고치는 날에 맞추고 나머지 날은 흐리게 둔다. 고치는 날이 비어 있으면 모두 보여준다. */
function editMapView({ trip, day, spots }) {
  const own = spots.filter((spot) => spot.dayId === day?.id);
  const count = own.length;
  // 공항은 시내에서 멀어, 함께 맞추면 나머지 핀이 한곳에 뭉친다.
  const hasVisit = own.some((spot) => !isAirport(spot));
  const dim = (spot) => {
    if (count === 0) return spot;
    if (spot.dayId === day.id) return { ...spot, skipFit: hasVisit && isAirport(spot) };
    return { ...spot, dimmed: true, compact: true, skipFit: true };
  };
  // 장소를 담거나 빼면 그날에 맞춰 다시 보여준다.
  return { key: `trip:${trip?.id}:edit:${day?.id}:${count}`, spots: spots.map(dim), showRoute: true };
}

/** 일정 화면의 지도. 볼 때는 고른 날만 보여준다. */
function tripMapView({ trip, day, editing, spots, today }) {
  if (editing) return editMapView({ trip, day, spots });

  const during = Boolean(trip) && tripPhase(trip, today) === 'during';
  const { next } = trip ? dayProgress(day, today) : {};
  return {
    key: `trip:${trip?.id}:${day?.id}`,
    spots: spots
      .filter((spot) => spot.dayId === day?.id)
      .map((spot) => ({
        ...spot,
        pending: during && !spot.arrivedAt,
        isNext: spot.id === next?.id,
      })),
    showRoute: true,
  };
}

/**
 * 어떤 화면(일정, 중국어, 추천 코스)을 보고 있는지와, 그 화면이 지도에 그릴 내용을 정한다.
 */
export function PlannerProvider({ children }) {
  const { trips, activeTrip, activeTripId, orderedSpots } = useTrips();
  const { setActiveSpotId } = useMapControl();
  const today = useToday();

  // 이미 일정이 있는 사용자는 자기 일정부터, 처음이면 추천 코스부터 보여준다.
  const [tab, setTab] = useState(() => (trips.length > 0 ? 'trip' : 'course'));
  const [courseId, setCourseId] = useState(null);
  // 보고 있던 여행의 도시부터 추천한다. 추천할 장소가 없는 도시면 첫 도시를 보여준다.
  const [cityId, setCityId] = useState(() =>
    PLACE_CITY_IDS.includes(activeTrip?.cityId) ? activeTrip.cityId : PLACE_CITY_IDS[0],
  );
  const [editing, setEditing] = useState(false);
  // 여행마다 고른 날을 따로 기억한다. 고른 적이 없으면 오늘(여행 전이면 첫날)이다.
  const [pickedDays, setPickedDays] = useState({});

  const theme = getTheme(activeTrip?.themeId, activeTrip ? activeTrip.cityId : cityId);
  useThemeVars(theme);

  /** 지도에서 핀을 고른다. 편집할 때 다른 날의 핀을 누르면 그날을 고친다. */
  const pickPin = useCallback(
    (spotId) => {
      const picked = editing && findSpot(activeTrip, spotId);
      if (picked) setPickedDays((days) => ({ ...days, [activeTripId]: picked.day.dayIndex }));
      setActiveSpotId(spotId);
    },
    [editing, activeTrip, activeTripId, setActiveSpotId],
  );

  const value = useMemo(() => {
    const course = getCourse(courseId);
    const show = (nextTab, nextCourseId = null) => {
      setTab(nextTab);
      setCourseId(nextCourseId);
      setEditing(false);
      setActiveSpotId(null);
    };

    const targetTrip = findTargetTrip(trips, activeTripId, cityId);
    const savedIds = placeIdsIn(targetTrip);

    const lastDay = (activeTrip?.days.length ?? 1) - 1;
    const dayIndex = Math.min(
      pickedDays[activeTripId] ?? initialDayIndex(activeTrip, today),
      Math.max(0, lastDay),
    );
    const day = activeTrip?.days[dayIndex] ?? null;

    const mapView =
      tab === 'course'
        ? courseMapView({ course, cityId, savedIds })
        : tripMapView({
            trip: activeTrip,
            day,
            editing,
            spots: orderedSpots,
            today,
          });

    return {
      tab,
      today,
      theme,
      course,
      cityId,
      targetTrip,
      savedIds,
      day,
      dayIndex,
      editing,
      mapView: { ...mapView, theme },
      pickPin,
      openTrip: () => show('trip'),
      openTalk: () => show('talk'),
      openCourseList: () => show('course'),
      selectCity: (id) => {
        setCityId(id);
        show('course');
      },
      openCourse: (id) => show('course', id),
      selectDay: (index) => {
        setPickedDays((picked) => ({ ...picked, [activeTripId]: index }));
        setActiveSpotId(null);
      },
      setEditing: (next) => {
        setEditing(next);
        setActiveSpotId(null);
      },
    };
  }, [
    tab,
    courseId,
    cityId,
    editing,
    pickedDays,
    trips,
    activeTrip,
    activeTripId,
    orderedSpots,
    today,
    theme,
    pickPin,
    setActiveSpotId,
  ]);

  return <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>;
}

export function usePlanner() {
  const ctx = useContext(PlannerContext);
  if (!ctx) throw new Error('usePlanner must be used within a PlannerProvider');
  return ctx;
}
