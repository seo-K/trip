import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import SpotCard from './SpotCard.jsx';
import SpotEditor from './SpotEditor.jsx';
import styles from './SpotList.module.css';

export default function SpotList({ trip, day }) {
  const [editingId, setEditingId] = useState(null);
  const { spots } = day;
  const editing = spots.find((spot) => spot.id === editingId);

  // 빈 날에도 놓을 수 있어야 한다 (정렬 대상이 없으면 SortableContext만으론 부족).
  const { setNodeRef, isOver } = useDroppable({ id: `day-drop-${day.id}` });

  return (
    <SortableContext items={spots.map((s) => s.id)} strategy={verticalListSortingStrategy}>
      <ol
        ref={setNodeRef}
        className={`${styles.list} ${isOver && spots.length === 0 ? styles.dropTarget : ''}`}
      >
        {spots.length === 0 && <li className={styles.emptyDay}>아직 담은 장소가 없습니다</li>}

        {spots.map((spot, i) => (
          <SpotCard
            key={spot.id}
            trip={trip}
            day={day}
            spot={spot}
            index={i}
            onEdit={() => setEditingId(spot.id)}
          />
        ))}
      </ol>
      {editing && (
        <SpotEditor trip={trip} day={day} spot={editing} onClose={() => setEditingId(null)} />
      )}
    </SortableContext>
  );
}
