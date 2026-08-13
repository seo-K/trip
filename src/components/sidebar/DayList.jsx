import { useMemo } from 'react';
import { useTrips } from '../../context/TripContext.jsx';
import DayCard from './DayCard.jsx';
import Button from '../ui/Button.jsx';

export default function DayList({ trip }) {
  const { dispatch } = useTrips();

  const days = useMemo(
    () => [...trip.days].sort((a, b) => a.dayIndex - b.dayIndex),
    [trip.days],
  );

  return (
    <>
      {days.map((day, i) => (
        <DayCard
          key={day.id}
          trip={trip}
          day={day}
          isFirst={i === 0}
          isLast={i === days.length - 1}
          // Numbering continues across days so it matches the map markers.
          startSeq={days.slice(0, i).reduce((n, d) => n + d.spots.length, 0) + 1}
        />
      ))}

      <Button variant="secondary" block onClick={() => dispatch({ type: 'ADD_DAY', tripId: trip.id })}>
        + Day {days.length + 1} 추가
      </Button>
    </>
  );
}
