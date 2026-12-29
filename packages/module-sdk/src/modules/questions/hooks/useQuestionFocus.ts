import { type RefObject, useLayoutEffect, useState } from "react";

/** A live region is read only when its text arrives after the region itself. */
const ANNOUNCE_AFTER_MS = 100;

/** Whether nothing on the page has the focus, so nobody is typing. */
function isFocusFree(): boolean {
  return document.activeElement === null || document.activeElement === document.body;
}

/**
 * The focus of a question nobody opened: it takes the focus when it appears,
 * so that a keyboard and a screen reader are there, but never away from
 * something a person is using: then a live region has to name it. When it
 * goes while it has the focus, the focus returns to where it was before.
 *
 * @param panel The element of the question.
 * @returns Whether a live region has to name the question.
 */
export function useQuestionFocus(panel: RefObject<HTMLElement | null>): boolean {
  const [isAnnounced, setIsAnnounced] = useState(false);
  useLayoutEffect(() => {
    const element = panel.current;
    let cameFrom: HTMLElement | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    function handleFocusIn({ relatedTarget }: FocusEvent): void {
      if (relatedTarget instanceof HTMLElement && element?.contains(relatedTarget) === false) {
        cameFrom = relatedTarget;
      }
    }
    element?.addEventListener("focusin", handleFocusIn);
    if (isFocusFree()) element?.focus({ preventScroll: true });
    else timer = setTimeout(() => setIsAnnounced(true), ANNOUNCE_AFTER_MS);
    return () => {
      clearTimeout(timer);
      element?.removeEventListener("focusin", handleFocusIn);
      if (element?.contains(document.activeElement) !== true) return;
      // After React has removed the question; the next one may have taken the focus by then.
      setTimeout(() => {
        if (isFocusFree() && cameFrom?.isConnected === true) cameFrom.focus();
      }, 0);
    };
  }, [panel]);
  return isAnnounced;
}
