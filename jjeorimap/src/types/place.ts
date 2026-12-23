export type PlaceCategory = 'sight' | 'street' | 'food' | 'suburb';

/** 고덕지도 기준(GCJ-02) [경도, 위도] */
export type GcjCoord = readonly [lng: number, lat: number];

export type Verdict = 'again' | 'once' | 'skip';

export interface Review {
  verdict: Verdict;
  summary: string;
  good: string;
  bad: string;
  tip?: string;
  /** YYYY-MM */
  visitedAt: string;
}

export interface Photo {
  /** public 폴더 기준 경로(예: photos/a.jpg). 외부 주소는 중국에서 막힐 수 있어 쓰지 않습니다. */
  src: string;
  alt: string;
}

export interface Place {
  id: string;
  category: PlaceCategory;
  name: string;
  nameZh: string;
  addressZh: string;
  coord: GcjCoord;
  description: string;
  metro: string;
  photos: Photo[];
  /** 아직 쓰지 않은 후기는 null로 둡니다. */
  review: Review | null;
}

export interface City {
  id: string;
  name: string;
  nameZh: string;
  places: Place[];
}

export interface NumberedPlace {
  place: Place;
  number: number;
}
