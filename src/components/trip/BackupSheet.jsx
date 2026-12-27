import { useState } from 'react';
import { saveBackupFile } from '../../backup/backupFile.js';
import { useTrips } from '../../context/TripContext.jsx';
import { collectPhotos } from '../../data/photoStore.js';
import { decodeBackup, encodeBackup, pickBackupTrips } from '../../data/transfer.js';
import ActionButton from '../ui/ActionButton.jsx';
import Sheet from '../ui/Sheet.jsx';
import SheetHeader from '../ui/SheetHeader.jsx';
import styles from './BackupSheet.module.css';

function SaveBackup({ trips }) {
  const [saved, setSaved] = useState(false);
  const hasStoredPhotos = trips.flatMap(collectPhotos).some(({ kind }) => kind === 'blob');
  const save = async () => setSaved(await saveBackupFile(encodeBackup(trips)));

  return (
    <section className={styles.backup__box}>
      <h3 className={styles.backup__title}>파일로 저장</h3>
      <p className={styles.backup__text}>
        여행 {trips.length}개를 파일 하나에 담습니다.
        {hasStoredPhotos && ' 예전 화면에서 넣은 사진은 담기지 않습니다.'}
      </p>
      <ActionButton look="fill" onClick={save} aria-live="polite">
        {saved ? '저장했습니다' : '파일로 저장'}
      </ActionButton>
    </section>
  );
}

function LoadBackup({ trips, onDone }) {
  const { dispatchWithUndo } = useTrips();
  const [message, setMessage] = useState('');

  const load = async (event) => {
    const input = event.target;
    const [file] = input.files;
    if (!file) return;
    setMessage('');
    const backup = decodeBackup(await file.text().catch(() => ''));
    input.value = ''; // 같은 파일을 다시 고를 수 있게
    if (!backup) {
      setMessage('쩌리바에서 저장한 파일이 아닙니다.');
      return;
    }
    const added = pickBackupTrips(trips, backup.trips);
    const unread = backup.unread > 0 ? ` ${backup.unread}개는 읽지 못했습니다.` : '';
    if (added.length === 0) {
      setMessage(unread ? unread.trim() : '파일의 여행이 이미 모두 있습니다.');
      return;
    }
    dispatchWithUndo({ type: 'IMPORT_TRIPS', trips: added }, `여행 ${added.length}개를 불러왔습니다.${unread}`);
    onDone();
  };

  return (
    <section className={styles.backup__box}>
      <h3 className={styles.backup__title}>파일 불러오기</h3>
      {trips.length > 0 && <p className={styles.backup__text}>지금 있는 여행은 그대로 둡니다.</p>}
      <label className={styles.backup__file}>
        파일 고르기
        <input type="file" accept=".json,application/json" onChange={load} />
      </label>
      {message && (
        <p className={styles.backup__error} role="alert">
          {message}
        </p>
      )}
    </section>
  );
}

/** 모든 여행을 파일로 저장하고 불러온다. 여행이 없으면 불러오기만 한다. */
export default function BackupSheet({ onBack, onClose }) {
  const { trips } = useTrips();
  const title = trips.length > 0 ? '전체 일정 백업' : '백업 파일 불러오기';
  return (
    <Sheet label={title} onClose={onClose}>
      <SheetHeader title={title} onBack={onBack} />
      {trips.length > 0 && <SaveBackup trips={trips} />}
      <LoadBackup trips={trips} onDone={onClose} />
    </Sheet>
  );
}
