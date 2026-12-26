import { useState } from 'react';
import { usePlanner } from '../../context/PlannerContext.jsx';
import { useMapControl } from '../../context/MapContext.jsx';
import { photosOf, photoUrl } from '../../data/placePhotos.js';
import { placeToSpot } from '../../data/places.js';
import { placeSpotId } from '../../data/tripPlaces.js';
import { hasFixedEnd } from '../../data/coursePlan.js';
import Button from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';
import PlaceInfo from '../ui/PlaceInfo.jsx';
import Stop from '../ui/Stop.jsx';
import StartDateForm from './StartDateForm.jsx';
import { usePlaceActions } from './usePlaceActions.js';
import styles from './Course.module.css';

/** 담고 빼는 버튼이 있는 추천 장소 한 줄. */
export default function PlaceStop({ place, number, dayIndex = 0 }) {
  const { targetTrip, savedIds } = usePlanner();
  const { activeSpotId, toggleSpot } = useMapControl();
  const { addPlace, removePlace } = usePlaceActions();
  const [picking, setPicking] = useState(false);

  const saved = savedIds.has(place.id);
  const [cover] = photosOf(place.id);
  const mapId = placeSpotId(place.id);

  const add = (options) => {
    addPlace(place, options);
    setPicking(false);
  };

  const handleClick = () => {
    if (saved) removePlace(place);
    else setPicking((open) => !open);
  };

  return (
    <Stop
      number={number}
      name={place.name}
      nameLocal={place.nameLocal}
      image={cover && photoUrl(cover)}
      dayIndex={dayIndex}
      filled={saved}
      active={activeSpotId === mapId}
      onToggle={() => toggleSpot(mapId)}
      tools={
        <Button
          variant={saved ? 'secondary' : 'primary'}
          className={styles.save}
          aria-label={`${place.name} ${saved ? '빼기' : '담기'}`}
          title={saved ? '누르면 일정에서 뺍니다' : undefined}
          aria-expanded={saved ? undefined : picking}
          onClick={handleClick}
        >
          <Icon name={saved ? 'check' : 'calendarPlus'} size={18} weight={saved ? 3 : 2.2} />
          {saved ? '담음' : '담기'}
        </Button>
      }
      extra={
        picking &&
        !saved &&
        (targetTrip ? (
          <div className={styles.dayPicker}>
            <p>어느 날에 담을까요?</p>
            {targetTrip.days.map((day) => (
              <Button key={day.id} onClick={() => add({ day })}>
                Day {day.dayIndex + 1}
              </Button>
            ))}
            {!hasFixedEnd(targetTrip) && <Button onClick={() => add()}>새 날</Button>}
          </div>
        ) : (
          <StartDateForm onPick={(startDate) => add({ startDate })} />
        ))
      }
    >
      <PlaceInfo
        spot={placeToSpot(place)}
        photos={photosOf(place.id)}
        description={place.description}
        metro={place.metro}
      />
    </Stop>
  );
}
