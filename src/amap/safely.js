/**
 * 지도 SDK를 정리하는 호출을 감싼다. 파일을 일부만 받은 SDK나 이미 없앤 지도는 정리하다가
 * 오류를 내는데, 그대로 두면 화면 전체가 사라진다.
 */
export function safely(cleanUp) {
  try {
    cleanUp();
  } catch (error) {
    console.warn('[amap] 지도 정리 실패', error);
  }
}
