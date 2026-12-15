import { type KeyboardEvent, type PointerEvent, useRef } from "react";
import type { IMenuFocusHandlers } from "../interfaces/IMenuFocusHandlers.ts";

/**
 * Hands the focus back to a menu's trigger only when the menu was closed
 * with the keyboard: closed with the pointer, the browser would show the
 * trigger's focus ring as if the keyboard had been used.
 *
 * @param handlers The caller's own handlers of these events, called first.
 * @returns The handlers to pass to the menu's content.
 */
export function useMenuFocusReturn(handlers: IMenuFocusHandlers): Required<IMenuFocusHandlers> {
  const closedByPointer = useRef(false);
  function handlePointerDown(event: PointerEvent<HTMLDivElement>): void {
    closedByPointer.current = true;
    handlers.onPointerDown?.(event);
  }
  function handlePointerDownOutside(
    event: Parameters<NonNullable<IMenuFocusHandlers["onPointerDownOutside"]>>[0],
  ): void {
    closedByPointer.current = true;
    handlers.onPointerDownOutside?.(event);
  }
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    closedByPointer.current = false;
    handlers.onKeyDown?.(event);
  }
  function handleCloseAutoFocus(event: Event): void {
    handlers.onCloseAutoFocus?.(event);
    if (closedByPointer.current) event.preventDefault();
    closedByPointer.current = false;
  }
  return {
    onPointerDown: handlePointerDown,
    onPointerDownOutside: handlePointerDownOutside,
    onKeyDown: handleKeyDown,
    onCloseAutoFocus: handleCloseAutoFocus,
  };
}
