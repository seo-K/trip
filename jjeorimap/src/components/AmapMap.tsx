import { useRef } from 'react';
import { useAmap } from '../hooks/useAmap';
import type { NumberedPlace } from '../types/place';

interface AmapMapProps {
  items: NumberedPlace[];
  selectedId: string | null;
  onReady: () => void;
  onFail: () => void;
}

export function AmapMap({ items, selectedId, onReady, onFail }: AmapMapProps) {
  const container = useRef<HTMLDivElement>(null);
  useAmap(container, items, selectedId, { onReady, onFail });

  return <div className="place-map__canvas" ref={container} />;
}
