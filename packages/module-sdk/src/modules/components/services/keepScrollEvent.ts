import type { SyntheticEvent } from "react";

/**
 * Lets a floating list scroll while a dialog is open: the dialog locks scrolling for everything outside of
 * it, and a list in a portal is outside. The lock listens on the document, which the event then never reaches.
 *
 * @param event The `wheel` or `touchmove` event of the list.
 */
export function keepScrollEvent(event: SyntheticEvent): void {
  event.stopPropagation();
}
