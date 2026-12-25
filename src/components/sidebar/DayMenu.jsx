import { useTrips } from '../../context/TripContext.jsx';
import { collectPhotos, deletePhotos } from '../../data/photoStore.js';
import MenuRow from '../ui/MenuRow.jsx';
import Sheet from '../ui/Sheet.jsx';
import SheetHeader from '../ui/SheetHeader.jsx';
import { usePlanner } from '../../context/PlannerContext.jsx';

/** 날 하나를 옮기거나 삭제하는 메뉴. */
export default function DayMenu({ trip, day, onClose }) {
  const { dispatch, dispatchWithUndo } = useTrips();
  const { selectDay } = usePlanner();
  const { id: dayId, dayIndex, spots } = day;
  const title = `Day ${dayIndex + 1}`;

  const move = (direction) => {
    dispatch({ type: 'MOVE_DAY', tripId: trip.id, dayId, direction });
    selectDay(dayIndex + direction);
    onClose();
  };

  // 사진은 지우면 되돌릴 수 없으므로 먼저 묻고, 나머지는 실행 취소로 되돌린다.
  const remove = async () => {
    const action = { type: 'DELETE_DAY', tripId: trip.id, dayId };
    const photos = collectPhotos(day);
    if (photos.length === 0) {
      dispatchWithUndo(action, `${title} 삭제 완료`);
      onClose();
      return;
    }
    if (!window.confirm(`${title}을(를) 삭제할까요?\n장소 ${spots.length}곳과 사진이 함께 삭제됩니다.`)) return;
    onClose();
    await deletePhotos(photos);
    dispatch(action);
  };

  return (
    <Sheet label={`${title} 메뉴`} onClose={onClose}>
      <SheetHeader title={title} onClose={onClose} />
      <ul>
        <MenuRow icon="up" name="앞으로 옮기기" disabled={dayIndex === 0} onClick={() => move(-1)} />
        <MenuRow
          icon="below"
          name="뒤로 옮기기"
          disabled={dayIndex === trip.days.length - 1}
          onClick={() => move(1)}
        />
        <MenuRow
          icon="trash"
          name="날 삭제"
          side={spots.length > 0 ? `장소 ${spots.length}곳 포함` : undefined}
          onClick={remove}
        />
      </ul>
    </Sheet>
  );
}
