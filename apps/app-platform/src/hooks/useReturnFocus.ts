import { type RefObject, useRef } from "react";

/**
 * Returns focus to the button that opened a dialog when it closes (Radix
 * restores focus only to a registered `Trigger`), or to `fallback` when
 * that button is gone, such as the row of a revoked token.
 */
export function useReturnFocus(fallback?: RefObject<HTMLElement | null>): {
  readonly remember: (opener: HTMLElement) => void;
  readonly onCloseAutoFocus: (event: Event) => void;
} {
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
