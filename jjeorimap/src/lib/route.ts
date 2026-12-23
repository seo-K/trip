export function parsePlaceId(hash: string): string | null {
  return /^#\/place\/([\w-]+)$/.exec(hash)?.[1] ?? null;
}

export const placeHref = (id: string) => `#/place/${id}`;
export const LIST_HREF = '#/';
