import { useState } from 'react';
import { useTrips } from '../../context/TripContext.jsx';
import { useMapControl } from '../../context/MapContext.jsx';
import LocationSearchInput from './LocationSearchInput.jsx';
import PhotoUploader from './PhotoUploader.jsx';
import Button from '../ui/Button.jsx';
import styles from './SpotForm.module.css';

/**
 * Add/edit form for one spot. Passing `spot` switches it to edit mode.
 * Photos are written through immediately (they live in IndexedDB), while the
 * text fields are committed on save.
 */
export default function SpotForm({ trip, day, spot, onDone, onCancel }) {
  const { dispatch } = useTrips();
  const { cancelPick } = useMapControl();
  const isEdit = Boolean(spot);

  const [draft, setDraft] = useState(() => ({
    name: spot?.name ?? '',
    address: spot?.address ?? '',
    lng: spot?.lng ?? null,
    lat: spot?.lat ?? null,
    notes: spot?.notes ?? '',
    visitedDate: spot?.visitedDate ?? day.date ?? '',
    photos: spot?.photos ?? [],
  }));
  const [error, setError] = useState('');

  const update = (patch) => setDraft((prev) => ({ ...prev, ...patch }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!draft.name.trim()) {
      setError('장소 이름을 입력해 주세요.');
      return;
    }

    const patch = {
      name: draft.name.trim(),
      address: draft.address,
      lng: draft.lng,
      lat: draft.lat,
      notes: draft.notes,
      visitedDate: draft.visitedDate || null,
      photos: draft.photos,
    };

    if (isEdit) {
      dispatch({ type: 'UPDATE_SPOT', tripId: trip.id, dayId: day.id, spotId: spot.id, patch });
    } else {
      dispatch({ type: 'ADD_SPOT', tripId: trip.id, dayId: day.id, partial: patch });
    }
    cancelPick();
    onDone();
  };

  const handleCancel = () => {
    cancelPick();
    onCancel();
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.field}>
        <span className={styles.label}>위치</span>
        <LocationSearchInput
          value={draft}
          onPick={(loc) =>
            update({
              // A search result fills the name only when the user hasn't typed one.
              name: draft.name.trim() || loc.name,
              address: loc.address,
              lng: loc.lng,
              lat: loc.lat,
            })
          }
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor={`spot-name-${day.id}`}>
          장소 이름
        </label>
        <input
          id={`spot-name-${day.id}`}
          className={styles.input}
          value={draft.name}
          onChange={(e) => update({ name: e.target.value })}
          placeholder="예: 와이탄 야경"
          autoFocus
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor={`spot-date-${day.id}`}>
          방문 날짜
        </label>
        <input
          id={`spot-date-${day.id}`}
          type="date"
          className={styles.input}
          value={draft.visitedDate ?? ''}
          onChange={(e) => update({ visitedDate: e.target.value })}
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor={`spot-notes-${day.id}`}>
          메모
        </label>
        <textarea
          id={`spot-notes-${day.id}`}
          className={styles.textarea}
          value={draft.notes}
          onChange={(e) => update({ notes: e.target.value })}
          placeholder="무엇을 했는지, 어땠는지 기록해 보세요"
        />
      </div>

      <div className={styles.field}>
        <span className={styles.label}>사진</span>
        <PhotoUploader photos={draft.photos} onChange={(photos) => update({ photos })} />
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.actions}>
        <Button variant="ghost" onClick={handleCancel}>
          취소
        </Button>
        <Button variant="primary" type="submit">
          {isEdit ? '수정 완료' : '장소 추가'}
        </Button>
      </div>
    </form>
  );
}
