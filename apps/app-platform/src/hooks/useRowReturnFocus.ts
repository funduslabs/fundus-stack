import { useRef } from "react";
import type { IDialogReturnFocus } from "../interfaces/IDialogReturnFocus.ts";
import type { IRowOpener } from "../interfaces/IRowOpener.ts";
import { returnFocusTargetOf } from "../services/returnFocusTargetOf.ts";

/**
 * Gives focus back when a dialog closes that was opened from a button
 * outside it (WCAG 2.4.3): to that button, or, when the change replaced it,
 * to the first button of its card or table row, or, when the row is gone
 * too (a filtered list), to the page's `[data-return-focus]` control.
 *
 * @returns The focus handlers of the dialog's content.
 */
export function useRowReturnFocus(): IDialogReturnFocus {
  const opener = useRef<IRowOpener | undefined>(undefined);
  return {
    onOpenAutoFocus: () => {
      const element = document.activeElement;
      opener.current =
        element instanceof HTMLElement && element !== document.body
          ? { element, container: element.closest<HTMLElement>("[data-product], tr") }
          : undefined;
    },
    onCloseAutoFocus: (event) => {
      const saved = opener.current;
      opener.current = undefined;
      if (saved === undefined) return;
      const target = returnFocusTargetOf(saved);
      if (target === null) return;
      event.preventDefault();
      target.focus();
    },
  };
}
