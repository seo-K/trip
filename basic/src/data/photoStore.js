import { get, set, del, createStore } from 'idb-keyval';
import { genId } from '../utils/id.js';
import { downscaleImage } from '../utils/image.js';

/**
 * Photo bytes live in IndexedDB, not localStorage: a handful of base64 photos
 * would blow localStorage's ~5MB quota. Only the photo *id* is kept in the trip
 * JSON, so that stays tiny.
 */
const photoDB = createStore('trip-app-photos', 'photos');

/**
 * Downscales and stores an image file. Returns the id to reference it by.
 * @param {File} file
 * @returns {Promise<string>} photo id
 */
export async function savePhoto(file) {
  const blob = await downscaleImage(file);
  const id = genId();
  await set(id, blob, photoDB);
  return id;
}

/** @returns {Promise<Blob|undefined>} */
export function getPhoto(id) {
  return get(id, photoDB);
}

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
