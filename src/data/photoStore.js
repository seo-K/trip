import { del, createStore } from 'idb-keyval';

/**
 * Photo bytes live in IndexedDB, not localStorage: a handful of base64 photos
 * would blow localStorage's ~5MB quota. Only the photo *id* is kept in the trip
 * JSON, so that stays tiny.
 *
 * 새 화면에는 사진 기능이 없고, /basic/에서 넣은 사진을 장소와 함께 지울 때만 쓴다.
 */
const photoDB = createStore('trip-app-photos', 'photos');

/** Deletes one stored blob. Missing keys are a no-op. */
export async function deletePhoto(id) {
  try {
    await del(id, photoDB);
  } catch (err) {
    console.warn('[photoStore] 사진 삭제 실패', id, err);
  }
}

/**
 * Deletes every blob referenced by the given photo list — used when a spot, day,
 * or trip is removed so IndexedDB doesn't accumulate orphans.
 * @param {import('./models.js').Photo[]} photos
 */
export async function deletePhotos(photos = []) {
  await Promise.all(
    photos.filter((p) => p.kind === 'blob').map((p) => deletePhoto(p.value)),
  );
}

/** Collects every photo across a day (or trip) subtree, for bulk cleanup. */
export function collectPhotos(node) {
  if (!node) return [];
  if (Array.isArray(node.days)) return node.days.flatMap(collectPhotos);
  if (Array.isArray(node.spots)) return node.spots.flatMap((s) => s.photos ?? []);
  return node.photos ?? [];
}
