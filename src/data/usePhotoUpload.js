import { useState } from 'react';
import { savePhoto } from './photoStore.js';
import { genId } from '../utils/id.js';
import { isImageFile } from '../utils/image.js';

/**
 * 사진 파일을 줄여서 저장하고, 저장한 사진 목록을 onAdd로 넘긴다.
 *
 * @param {(added: import('./models.js').Photo[]) => void} onAdd
 */
export function usePhotoUpload(onAdd) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  /** `<input type="file">`의 onChange */
  const handleFiles = async (event) => {
    const files = [...event.target.files].filter(isImageFile);
    // Let the same file be chosen again after removing it.
    event.target.value = '';
    if (files.length === 0) return;

    setBusy(true);
    setError('');
    try {
      const added = [];
      for (const file of files) {
        added.push({ id: genId(), kind: 'blob', value: await savePhoto(file) });
      }
      onAdd(added);
    } catch (err) {
      console.error('[usePhotoUpload] 사진 저장 실패', err);
      setError('사진을 저장하지 못했습니다. 저장 공간이 부족할 수 있습니다.');
    } finally {
      setBusy(false);
    }
  };

  return { busy, error, handleFiles };
}
