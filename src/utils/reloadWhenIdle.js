const CHECK_MS = 3000;
/** 창을 열었거나 일정을 고치는 중이거나, 아직 저장하지 못한 내용이 있는 화면. */
const BUSY = '[role="dialog"], [data-view="edit"], [data-unsaved], input:focus, textarea:focus, select:focus';

/** 새 버전으로 바꾸려고 새로고침한다. 입력 중이면 끝날 때까지 기다린다. */
export function reloadWhenIdle() {
  if (document.querySelector(BUSY)) setTimeout(reloadWhenIdle, CHECK_MS);
  else window.location.reload();
}
