import { useTrips } from '../../context/TripContext.jsx';
import { deletePhotos } from '../../data/photoStore.js';

/** 장소를 일정에서 뺀다. 사진은 지우면 되돌릴 수 없으므로 먼저 묻는다. */
export function useSpotRemoval() {
  const { dispatch, dispatchWithUndo } = useTrips();

  return async ({ name, spots, action }) => {
    const photos = spots.flatMap((spot) => spot.photos);
    if (photos.length === 0) {
      dispatchWithUndo(action, `일정에서 ${name} 빼기 완료`);
      return;
    }
    if (!window.confirm(`"${name}"을(를) 뺄까요?\n사진도 함께 삭제됩니다.`)) return;
    await deletePhotos(photos);
    dispatch(action);
  };
}
