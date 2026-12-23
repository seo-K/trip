import { useMemo, useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import SpotCard from './SpotCard.jsx';
import SpotForm from './SpotForm.jsx';
import styles from './SpotList.module.css';

export default function SpotList({ trip, day, startSeq, isFirstDay, isLastDay }) {
  const [editingId, setEditingId] = useState(null);

  const spots = useMemo(() => [...day.spots].sort((a, b) => a.order - b.order), [day.spots]);

  // 빈 날에도 놓을 수 있어야 한다 (정렬 대상이 없으면 SortableContext만으론 부족).
  const { setNodeRef, isOver } = useDroppable({ id: `day-drop-${day.id}` });

  return (
    <SortableContext
      items={spots.map((s) => s.id)}
      strategy={verticalListSortingStrategy}
    >
      <ol
        ref={setNodeRef}
        className={`${styles.list} ${isOver && spots.length === 0 ? styles.dropTarget : ''}`}
      >
        {spots.length === 0 && <li className={styles.emptyDay}>아직 담은 장소가 없습니다</li>}

        {spots.map((spot, i) =>
          editingId === spot.id ? (
            <li key={spot.id}>
              <SpotForm
                trip={trip}
                day={day}
                spot={spot}
                onDone={() => setEditingId(null)}
                onCancel={() => setEditingId(null)}
              />
            </li>
          ) : (
            <SpotCard
              key={spot.id}
              trip={trip}
              day={day}
              spot={spot}
              seq={startSeq + i}
              index={i}
              isFirst={i === 0}
              isLast={i === spots.length - 1}
              isFirstDay={isFirstDay}
              isLastDay={isLastDay}
              onEdit={() => setEditingId(spot.id)}
            />
          ),
        )}
      </ol>
    </SortableContext>
  );
}
