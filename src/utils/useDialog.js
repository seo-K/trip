import { useEffect, useRef } from 'react';

const FOCUSABLE =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [tabindex]:not([tabindex="-1"])';

/** 열려 있는 창. 겹쳐 열리면 맨 위의 창만 키보드에 답한다. */
const openDialogs = [];

/** Tab을 눌러도 초점이 창 안에서만 돌게 한다. */
function keepFocusInside(dialog, event) {
  const items = [...dialog.querySelectorAll(FOCUSABLE)].filter((item) => item.getClientRects().length > 0);
  if (items.length === 0) {
    event.preventDefault();
    return;
  }
  const current = document.activeElement;
  const isOutside = !dialog.contains(current) || current === dialog;
  const [first, last] = [items[0], items.at(-1)];
  if (event.shiftKey && (isOutside || current === first)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (isOutside || current === last)) {
    event.preventDefault();
    first.focus();
  }
}

/** 창이 열리면 초점을 창으로 옮기고, Esc로 닫고, 닫히면 원래 자리로 초점을 돌린다. */
export function useDialog(onClose) {
  const dialogRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const opener = document.activeElement;
    const dialog = dialogRef.current;
    dialog?.focus({ preventScroll: true });
    openDialogs.push(dialog);
    const onKeyDown = (event) => {
      if (openDialogs.at(-1) !== dialog) return;
      if (event.key === 'Escape') {
        // 이 키로 창이 닫힌 뒤 아래 창까지 이어서 닫히지 않게 한다.
        event.stopImmediatePropagation();
        closeRef.current?.();
      }
      if (event.key === 'Tab') keepFocusInside(dialog, event);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      openDialogs.splice(openDialogs.indexOf(dialog), 1);
      opener?.focus?.({ preventScroll: true });
    };
  }, []);

  return dialogRef;
}
