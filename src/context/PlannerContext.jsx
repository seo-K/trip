import { createContext, useContext, useMemo, useState } from 'react';
import { useTrips } from './TripContext.jsx';
import { useMapControl } from './MapContext.jsx';
import { courseDays, getCourse } from '../data/courses.js';
import { PLACE_CITY_IDS, placesInCity } from '../data/places.js';
import { dayProgress, initialDayIndex, isRecorded, tripPhase } from '../data/progress.js';
import { findTargetTrip, placeIdsIn, placesToMapSpots } from '../data/tripPlaces.js';
import { usePhotoUrls } from '../data/usePhotoUrls.js';
import { getTheme } from '../theme/themes.js';
import { useThemeVars } from '../theme/useThemeVars.js';
import { useToday } from '../utils/useToday.js';

const PlannerContext = createContext(null);

/** 다녀온 장소의 핀에 보여줄 첫 사진. */
function usePinPhotos(spots) {
  const photos = useMemo(
    () => spots.filter(isRecorded).flatMap((spot) => spot.photos.slice(0, 1)),
    [spots],
  );
  const urls = usePhotoUrls(photos);
  return useMemo(
    () => new Map(spots.map((spot) => [spot.id, urls[spot.photos[0]?.id]])),
    [spots, urls],
  );
}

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

/** 일정과 기록 화면의 지도. 편집할 때는 모든 날을, 볼 때는 고른 날만 보여준다. */
function tripMapView({ trip, tab, day, editing, spots, today, pinPhotos }) {
  const key = `${tab}:${trip?.id}`;
  if (editing) return { key: `${key}:edit`, spots, showRoute: true };

  const withPhoto = (spot) => ({ ...spot, photoUrl: pinPhotos.get(spot.id) });
  if (tab === 'record') {
    return { key, spots: spots.filter(isRecorded).map(withPhoto), showRoute: true };
  }

  const during = Boolean(trip) && tripPhase(trip, today) === 'during';
  const { next } = trip ? dayProgress(trip, day, today) : {};
  return {
    key: `${key}:${day?.id}`,
    spots: spots
      .filter((spot) => spot.dayId === day?.id)
      .map((spot) => ({
        ...withPhoto(spot),
        pending: during && !spot.arrivedAt,
        isNext: spot.id === next?.id,
      })),
    showRoute: true,
  };
}

/**
 * 어떤 화면(일정, 기록, 추천 코스)을 보고 있는지와, 그 화면이 지도에 그릴 내용을 정한다.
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
  const pinPhotos = usePinPhotos(orderedSpots);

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
            tab,
            day,
            editing,
            spots: orderedSpots,
            today,
            pinPhotos,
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
      openTrip: () => show('trip'),
      openRecord: () => show('record'),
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
    pinPhotos,
    setActiveSpotId,
  ]);

  return <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>;
}

export function usePlanner() {
  const ctx = useContext(PlannerContext);
  if (!ctx) throw new Error('usePlanner must be used within a PlannerProvider');
  return ctx;
}
