import gcoord from 'gcoord';
import type { GcjCoord } from '../types/place';

/** 고덕(GCJ-02) 좌표를 배경 지도와 GPS가 쓰는 WGS84로 바꿉니다. */
export function toMapCoord([lng, lat]: GcjCoord): [number, number] {
  return gcoord.transform([lng, lat], gcoord.GCJ02, gcoord.WGS84) as [number, number];
}
