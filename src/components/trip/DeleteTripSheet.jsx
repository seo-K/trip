import { useTrips } from '../../context/TripContext.jsx';
import { collectPhotos, deletePhotos } from '../../data/photoStore.js';
import ActionButton from '../ui/ActionButton.jsx';
import Sheet from '../ui/Sheet.jsx';
import SheetHeader from '../ui/SheetHeader.jsx';
import styles from './DeleteTripSheet.module.css';

/** 여행을 지우기 전에 한 번 더 묻는다. */
export default function DeleteTripSheet({ trip, onBack, onClose }) {
  const { dispatch } = useTrips();

  const handleDelete = async () => {
    onClose();
    // 기기에 저장한 사진도 함께 지운다. 남으면 지울 방법이 없다.
    await deletePhotos(collectPhotos(trip));
    dispatch({ type: 'DELETE_TRIP', tripId: trip.id });
  };

  return (
    <Sheet label="여행 삭제" onClose={onClose}>
      <SheetHeader title="여행을 삭제할까요?" onBack={onBack} />
      <p className={styles.text}>
        <strong>{trip.name || '이름 없는 여행'}</strong>의 일정과 사진이 모두 지워집니다.
      </p>
      <div className={styles.actions}>
        <ActionButton look="soft" onClick={onBack}>
          취소
        </ActionButton>
        <ActionButton className={styles.delete} onClick={handleDelete}>
          삭제
        </ActionButton>
      </div>
    </Sheet>
  );
}
