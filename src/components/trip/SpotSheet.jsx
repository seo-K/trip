import { useState } from 'react';
import { usePlanner } from '../../context/PlannerContext.jsx';
import { useTrips } from '../../context/TripContext.jsx';
import { arrivalTime } from '../../data/progress.js';
import { placeInfoOf } from '../../data/tripPlaces.js';
import { buildNavigationUrl } from '../../utils/amapLinks.js';
import SpotForm from '../sidebar/SpotForm.jsx';
import ActionButton from '../ui/ActionButton.jsx';
import Button from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';
import Sheet from '../ui/Sheet.jsx';
import RecordEditor from './RecordEditor.jsx';
import styles from './SpotSheet.module.css';

/** 장소 하나의 정보와 기록. 일정과 기록 화면이 같이 쓴다. */
export default function SpotSheet({ trip, day, spot, onShow, onClose }) {
  const { dispatch } = useTrips();
  const { today } = usePlanner();
  const [editing, setEditing] = useState(false);

  const target = { tripId: trip.id, dayId: day.id, spotId: spot.id };
  const place = placeInfoOf(spot);
  const address = spot.addressLocal || spot.address;
  const navUrl = buildNavigationUrl(spot);
  const time = arrivalTime(spot);

  // 지난날은 도착한 시각을 알 수 없어 날짜만 남긴다.
  const markVisited = () =>
    dispatch({
      type: 'ARRIVE_SPOT',
      ...target,
      at: day.date === today ? new Date().toISOString() : day.date,
    });

  if (editing) {
    const close = () => setEditing(false);
    return (
      <Sheet label={`${spot.name} 수정`} onClose={onClose}>
        <SpotForm trip={trip} day={day} spot={spot} onDone={close} onCancel={close} canPickOnMap={false} />
      </Sheet>
    );
  }

  return (
    <Sheet label={spot.name || '이름 없는 장소'} onClose={onClose}>
      <header className={styles.header}>
        <h2>{spot.name || '이름 없는 장소'}</h2>
        <button type="button" className={styles.close} onClick={onClose} aria-label="닫기">
          <Icon name="close" size={24} weight={2.2} />
        </button>
      </header>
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
      {place?.description && <p className={styles.text}>{place.description}</p>}
      {place?.metro && <p className={styles.text}>{place.metro}</p>}

      <RecordEditor target={target} spot={spot} />

      <div className={styles.actions}>
        {navUrl && <ActionButton href={navUrl}>택시 · 길찾기</ActionButton>}
        <ActionButton onClick={onShow}>기사에게 보여주기</ActionButton>
      </div>

      <footer className={styles.footer}>
        {spot.arrivedAt && (
          <>
            <span>{time ? `${time} 도착` : '다녀옴'}</span>
            <Button variant="ghost" onClick={() => dispatch({ type: 'CLEAR_ARRIVAL', ...target })}>
              도착 취소
            </Button>
          </>
        )}
        {!spot.arrivedAt && day.date <= today && (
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
