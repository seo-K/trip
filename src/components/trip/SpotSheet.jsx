import { useState } from 'react';
import { usePlanner } from '../../context/PlannerContext.jsx';
import { useTrips } from '../../context/TripContext.jsx';
import { photosOf } from '../../data/placePhotos.js';
import { spotBefore } from '../../data/progress.js';
import { placeInfoOf } from '../../data/tripPlaces.js';
import { visitInfo } from '../../data/visit.js';
import SpotEditor from '../sidebar/SpotEditor.jsx';
import ActionButton from '../ui/ActionButton.jsx';
import Button from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';
import NavigationLink from '../ui/NavigationLink.jsx';
import PlacePhotos from '../ui/PlacePhotos.jsx';
import Sheet from '../ui/Sheet.jsx';
import { ClosureNotice, VisitNeeds } from './VisitNotice.jsx';
import styles from './SpotSheet.module.css';

/** 장소 하나의 정보. */
export default function SpotSheet({ trip, day, spot, onShow, onClose }) {
  const { dispatch } = useTrips();
  const { today } = usePlanner();
  const [editing, setEditing] = useState(false);

  const target = { tripId: trip.id, dayId: day.id, spotId: spot.id };
  const place = placeInfoOf(spot);
  const { closure, needs } = visitInfo(spot, day.date, today);
  const address = spot.addressLocal || spot.address;

  // 지난날은 다녀온 시각을 알 수 없어 날짜만 남긴다.
  const markVisited = () =>
    dispatch({
      type: 'ARRIVE_SPOT',
      ...target,
      at: day.date === today ? new Date().toISOString() : day.date,
    });

  if (editing) {
    return <SpotEditor trip={trip} day={day} spot={spot} onClose={() => setEditing(false)} />;
  }

  return (
    <Sheet label={spot.name || '이름 없는 장소'} onClose={onClose}>
      <header className={styles.header}>
        <h2>{spot.name || '이름 없는 장소'}</h2>
        <button type="button" className={styles.close} onClick={onClose} aria-label="닫기">
          <Icon name="close" size={24} weight={2.2} />
        </button>
      </header>
      {closure && <ClosureNotice trip={trip} day={day} spot={spot} closure={closure} />}
      {place && <PlacePhotos name={spot.name} photos={photosOf(place.id)} />}
      {spot.nameLocal && (
        <p className={styles.local} lang="zh-CN">
          {spot.nameLocal}
        </p>
      )}
      {address && (
        <p className={styles.address} lang="zh-CN">
          {address}
        </p>
      )}
      <VisitNeeds needs={needs} />
      {place?.description && <p className={styles.text}>{place.description}</p>}
      {place?.metro && <p className={styles.text}>{place.metro}</p>}

      <div className={styles.actions}>
        <NavigationLink as={ActionButton} spot={spot} from={spotBefore(day, spot.id)} />
        <ActionButton onClick={onShow}>기사에게 보여주기</ActionButton>
      </div>

      <footer className={styles.footer}>
        {(spot.arrivedAt || spot.skipped) && (
          <>
            <span>{spot.skipped ? '건너뛴 곳' : '다녀온 곳'}</span>
            <Button variant="ghost" onClick={() => dispatch({ type: 'CLEAR_ARRIVAL', ...target })}>
              표시 취소
            </Button>
          </>
        )}
        {!spot.arrivedAt && !spot.skipped && day.date <= today && (
          <Button variant="ghost" onClick={markVisited}>
            다녀온 곳으로 표시
          </Button>
        )}
        <Button variant="ghost" onClick={() => setEditing(true)}>
          장소 수정
        </Button>
      </footer>
    </Sheet>
  );
}
