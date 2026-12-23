import type { PlaceCategory, Verdict } from '../types/place';

export const CATEGORY_LABEL: Record<PlaceCategory, string> = {
  sight: '명소',
  street: '거리',
  food: '먹거리',
  suburb: '근교',
};

export const VERDICT_LABEL: Record<Verdict, string> = {
  again: '또 갈래요',
  once: '한 번이면 충분',
  skip: '안 가도 돼요',
};
