import { useTrips } from '../../context/TripContext.jsx';
import PhotoStrip from './PhotoStrip.jsx';
import styles from './RecordEditor.module.css';

/**
 * 사진과 한 줄 메모. 적는 대로 저장된다.
 *
 * @param {{target: {tripId: string, dayId: string, spotId: string}, spot: object}} props
 */
export default function RecordEditor({ target, spot }) {
  const { dispatch } = useTrips();
  return (
    <div className={styles.editor}>
      <PhotoStrip target={target} spot={spot} />
      <textarea
        className={styles.memo}
        rows={1}
        value={spot.notes}
        onChange={(event) =>
          dispatch({ type: 'UPDATE_SPOT', ...target, patch: { notes: event.target.value } })
        }
        placeholder="한 줄 메모"
        aria-label={`${spot.name} 메모`}
      />
    </div>
  );
}
