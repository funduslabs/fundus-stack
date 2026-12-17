import type { RefObject } from "react";

/**
 * Puts focus back on a control when a dialog closes, as a trigger would,
 * while that control is still on the page; the dialog's default otherwise.
 *
 * @param event The dialog's close event.
 * @param target The control focus goes back to.
 */
export function focusOnClose(event: Event, target: RefObject<HTMLElement | null> | undefined): void {
  const element = target?.current;
  if (element === null || element === undefined || !element.isConnected) return;
  event.preventDefault();
  element.focus();
}
