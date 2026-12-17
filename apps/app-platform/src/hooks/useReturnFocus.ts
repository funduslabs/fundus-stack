import { type RefObject, useRef } from "react";
import type { IReturnFocus } from "../interfaces/IReturnFocus.ts";

/**
 * Returns focus to the button that opened a dialog when it closes (Radix
 * restores focus only to a registered `Trigger`), or to `fallback` when
 * that button is gone, such as the row of a revoked token.
 *
 * @param fallback The element that gets focus when the button is gone.
 * @returns The function that remembers the button, and the dialog's focus handler.
 */
export function useReturnFocus(fallback?: RefObject<HTMLElement | null>): IReturnFocus {
  const opener = useRef<HTMLElement | null>(null);
  return {
    remember: (element) => {
      opener.current = element;
    },
    onCloseAutoFocus: (event) => {
      const target = opener.current?.isConnected ? opener.current : fallback?.current;
      if (target === null || target === undefined) return;
      event.preventDefault();
      target.focus();
    },
  };
}
