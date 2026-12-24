import { useState } from 'react';
import { deletePhoto } from '../../data/photoStore.js';
import { usePhotoUrls } from '../../data/usePhotoUrls.js';
import { usePhotoUpload } from '../../data/usePhotoUpload.js';
import { genId } from '../../utils/id.js';
import Button from '../ui/Button.jsx';
import styles from './PhotoUploader.module.css';

/**
 * Photo picker for a spot. Uploaded files are downscaled and stored in IndexedDB
 * (only the id is kept in the trip JSON); pasted URLs are stored as-is.
 *
 * @param {{photos: import('../../data/models.js').Photo[], onChange: (photos) => void}} props
 */
export default function PhotoUploader({ photos, onChange }) {
  const [urlDraft, setUrlDraft] = useState('');
  const photoUrls = usePhotoUrls(photos);
  const { busy, error, handleFiles } = usePhotoUpload((added) => onChange([...photos, ...added]));

  const addUrl = () => {
    const value = urlDraft.trim();
    if (!value) return;
    onChange([...photos, { id: genId(), kind: 'url', value }]);
    setUrlDraft('');
  };

  const remove = async (photo) => {
    onChange(photos.filter((p) => p.id !== photo.id));
    if (photo.kind === 'blob') await deletePhoto(photo.value);
  };

  return (
    <div className={styles.uploader}>
      {photos.length > 0 && (
        <div className={styles.grid}>
          {photos.map((photo) => (
            <figure key={photo.id} className={styles.item}>
              {photoUrls[photo.id] && (
                <img className={styles.image} src={photoUrls[photo.id]} alt="" loading="lazy" />
              )}
              <button
                type="button"
                className={styles.remove}
                onClick={() => remove(photo)}
                aria-label="사진 삭제"
              >
                ✕
              </button>
            </figure>
          ))}
        </div>
      )}

      <div className={styles.actions}>
        <label className={styles.fileLabel}>
          {busy ? '저장 중…' : '＋ 사진 업로드'}
          <input
            className={styles.fileInput}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFiles}
            disabled={busy}
          />
        </label>
      </div>

      <div className={styles.urlRow}>
        <input
          className={styles.urlInput}
          value={urlDraft}
          onChange={(e) => setUrlDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addUrl();
            }
          }}
          placeholder="또는 이미지 주소(URL) 붙여넣기"
          aria-label="이미지 URL"
        />
        <Button onClick={addUrl} disabled={!urlDraft.trim()}>
          추가
        </Button>
      </div>

      {error && <p className={styles.error}>{error}</p>}
      {!error && photos.length > 0 && (
        <p className={styles.status}>
          업로드한 사진은 크기를 줄여 이 브라우저에 저장됩니다 ({photos.length}장)
        </p>
      )}
    </div>
  );
}
