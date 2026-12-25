import { useEffect, useMemo, useRef, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { usePlanner } from '../../context/PlannerContext.jsx';
import { useTrips } from '../../context/TripContext.jsx';
import DayCard from './DayCard.jsx';
import Button from '../ui/Button.jsx';
import styles from './DayList.module.css';

export default function DayList({ trip }) {
  const { dispatch } = useTrips();
  const [activeSpot, setActiveSpot] = useState(null);
  const { dayIndex } = usePlanner();
  const [firstDay] = useState(dayIndex);
  const listRef = useRef(null);

  // 보고 있던 날부터 고칠 수 있게 그날로 내린다.
  useEffect(() => {
    if (firstDay > 0) listRef.current?.querySelector(`[data-day="${firstDay}"]`)?.scrollIntoView();
  }, [firstDay]);

  const days = useMemo(
    () => [...trip.days].sort((a, b) => a.dayIndex - b.dayIndex),
    [trip.days],
  );

  const sensors = useSensors(
    // 살짝 끌어야 드래그로 인식 — 탭이 드래그로 오인되지 않게.
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    // 모바일: 길게 눌러야 시작되므로 사이드바 스크롤과 충돌하지 않는다.
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  /** 장소 id로 (날, 인덱스)를 찾는다. */
  const locate = (spotId) => {
    for (const day of days) {
      const index = [...day.spots]
        .sort((a, b) => a.order - b.order)
        .findIndex((s) => s.id === spotId);
      if (index >= 0) return { day, index };
    }
    return null;
  };

  const handleDragStart = ({ active }) => {
    setActiveSpot(locate(active.id)?.day.spots.find((s) => s.id === active.id) ?? null);
  };

  const handleDragEnd = ({ active, over }) => {
    setActiveSpot(null);
    if (!over) return;

    const from = locate(active.id);
    if (!from) return;

    // 빈 날 위에 놓으면 over.id가 그 날의 드롭 영역 id다.
    const emptyDay = days.find((d) => `day-drop-${d.id}` === over.id);
    const to = emptyDay ? { day: emptyDay, index: emptyDay.spots.length } : locate(over.id);
    if (!to) return;

    if (from.day.id === to.day.id && from.index === to.index) return;

    dispatch({
      type: 'REORDER_SPOT',
      tripId: trip.id,
      fromDayId: from.day.id,
      fromIndex: from.index,
      toDayId: to.day.id,
      toIndex: to.index,
    });
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveSpot(null)}
    >
      <div ref={listRef}>
        {days.map((day) => (
          <DayCard key={day.id} trip={trip} day={day} />
        ))}
      </div>

      <Button
        variant="secondary"
        block
        className={styles.addDay}
        onClick={() => dispatch({ type: 'ADD_DAY', tripId: trip.id })}
      >
        + Day {days.length + 1} 추가
      </Button>

      {/* 끌고 있는 동안 커서를 따라다니는 카드 */}
      <DragOverlay>
        {activeSpot ? (
          <div className={styles.dragPreview}>{activeSpot.name || '이름 없는 장소'}</div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
