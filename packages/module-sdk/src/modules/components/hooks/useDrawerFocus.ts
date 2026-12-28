import { useRef } from "react";
import type { IDrawerFocus } from "../interfaces/IDrawerFocus.ts";

/**
 * Moves the focus into a drawer when it opens, and back to where it was when it closes. Focus that the user has moved
 * to the page meanwhile stays there.
 *
 * @returns The handlers of the drawer's content.
 */
export function useDrawerFocus(): IDrawerFocus {
  const origin = useRef<Element | null>(null);
  const panel = useRef<HTMLElement | null>(null);
  function handleOpen(event: Event): void {
    event.preventDefault();
    origin.current = document.activeElement;
    if (!(event.currentTarget instanceof HTMLElement)) return;
    panel.current = event.currentTarget;
    // The panel is still outside: scrolling to it would move the page.
    panel.current.focus({ preventScroll: true });
  }
  function handleClose(event: Event): void {
    event.preventDefault();
    const { activeElement } = document;
    const isElsewhere =
      activeElement !== null && activeElement !== document.body && !panel.current?.contains(activeElement);
    if (!isElsewhere && origin.current instanceof HTMLElement) origin.current.focus();
  }
  return { onOpenAutoFocus: handleOpen, onCloseAutoFocus: handleClose };
}
