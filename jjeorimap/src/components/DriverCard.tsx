import { useEffect, useRef } from 'react';
import type { Place } from '../types/place';
import { StreetSign } from './StreetSign';

interface DriverCardProps {
  place: Place;
  onClose: () => void;
}

export function DriverCard({ place, onClose }: DriverCardProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog className="driver-card" ref={dialog} aria-label="기사님께 보여주기" onClose={onClose}>
      <div className="driver-card__body">
        <p className="driver-card__request" lang="zh-CN">
          师傅您好，请带我去这里。
        </p>
        <StreetSign nameZh={place.nameZh} addressZh={place.addressZh} size="large" />
        <p className="driver-card__guide">
          “기사님, 여기로 가 주세요.” {place.name}
        </p>
      </div>
      <button className="button button--primary" type="button" onClick={onClose}>
        닫기
      </button>
    </dialog>
  );
}
