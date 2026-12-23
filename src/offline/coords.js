import gcoord from 'gcoord';

/** 고덕(GCJ-02) 좌표를 오프라인 지도가 쓰는 WGS84로 바꾼다. */
export function toMapCoord({ lng, lat }) {
  return gcoord.transform([lng, lat], gcoord.GCJ02, gcoord.WGS84);
}
