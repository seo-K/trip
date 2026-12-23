import { useEffect, useState } from 'react';
import { getPhoto } from './photoStore.js';

/**
 * Resolves a photo list into displayable src strings: `url` photos pass through,
 * `blob` photos are fetched from IndexedDB and wrapped in object URLs. The object
 * URLs are revoked when the list changes or the component unmounts, so blobs
 * don't leak.
 *
 * @param {import('./models.js').Photo[]} photos
 * @returns {Record<string, string>} photo id -> src
 */
export function usePhotoUrls(photos) {
  const [urls, setUrls] = useState({});

  // Re-resolve only when the actual photo identities change, not on every render.
  const signature = photos.map((p) => `${p.id}:${p.kind}:${p.value}`).join('|');

  useEffect(() => {
    let cancelled = false;
    const created = [];

    (async () => {
      const next = {};
      for (const photo of photos) {
        if (photo.kind === 'url') {
          next[photo.id] = photo.value;
          continue;
        }
        try {
          const blob = await getPhoto(photo.value);
          if (!blob) continue;
          const objectUrl = URL.createObjectURL(blob);
          created.push(objectUrl);
          next[photo.id] = objectUrl;
        } catch (err) {
          console.warn('[usePhotoUrls] 사진을 불러오지 못했습니다', photo.id, err);
        }
      }
      if (cancelled) {
        created.forEach((u) => URL.revokeObjectURL(u));
        return;
      }
      setUrls(next);
    })();

    return () => {
      cancelled = true;
      created.forEach((u) => URL.revokeObjectURL(u));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  return urls;
}
