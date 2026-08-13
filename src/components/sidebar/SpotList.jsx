import { useMemo, useState } from 'react';
import SpotCard from './SpotCard.jsx';
import SpotForm from './SpotForm.jsx';

export default function SpotList({ trip, day, startSeq }) {
  const [editingId, setEditingId] = useState(null);

  const spots = useMemo(() => [...day.spots].sort((a, b) => a.order - b.order), [day.spots]);

  return (
    <>
      {spots.map((spot, i) =>
        editingId === spot.id ? (
          <SpotForm
            key={spot.id}
            trip={trip}
            day={day}
            spot={spot}
            onDone={() => setEditingId(null)}
            onCancel={() => setEditingId(null)}
          />
        ) : (
          <SpotCard
            key={spot.id}
            trip={trip}
            day={day}
            spot={spot}
            seq={startSeq + i}
            isFirst={i === 0}
            isLast={i === spots.length - 1}
            onEdit={() => setEditingId(spot.id)}
          />
        ),
      )}
    </>
  );
}
