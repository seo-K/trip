import { useOfflineStatus, type OfflineStatus as Status } from '../hooks/useOfflineStatus';

const MESSAGE: Record<Status, string> = {
  saving: '오프라인용으로 저장하는 중',
  saved: '오프라인 저장 완료',
  failed: '오프라인 저장 실패',
};

export function OfflineStatus() {
  const status = useOfflineStatus();
  return (
    <p className={`offline-status offline-status--${status}`} role="status">
      {MESSAGE[status]}
    </p>
  );
}
