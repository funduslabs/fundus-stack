import { useRef } from "react";

/** The focus handlers of a dialog's content. */
interface ReturnFocus {
  readonly onOpenAutoFocus: () => void;
  readonly onCloseAutoFocus: (event: Event) => void;
}

/**
 * For a dialog opened from a control outside it (no `DialogTrigger`):
 * remembers the element that had focus when it opened and puts focus back
 * there when it closes, so keyboard users keep their place (WCAG 2.4.3).
 * Falls back to the dialog's default when that element is gone. Spread
 * onto `DialogContent`. Unlike `host/useReturnFocus`, the opener needs no wiring.
 */
export function useDialogReturnFocus(): ReturnFocus {
  const opener = useRef<HTMLElement | null>(null);
  return {
    onOpenAutoFocus: () => {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    },
    onCloseAutoFocus: (event) => {
      const element = opener.current;
      opener.current = null;
      if (element?.isConnected === true) {
        event.preventDefault();
        element.focus();
      }
    },
  };
}
