import { useRef } from "react";
import type { IAfterMenu } from "../interfaces/IAfterMenu.ts";

/**
 * For a menu item that opens a dialog: opens it once the menu has closed
 * and its trigger has the focus again, so the focus returns to the trigger
 * when the dialog closes (WCAG 2.4.3).
 *
 * @param open Opens the dialog.
 * @returns The handlers of the item and of the content of the menu.
 */
export function useAfterMenu(open: () => void): IAfterMenu {
  const isSelected = useRef(false);
  return {
    handleSelect: () => {
      isSelected.current = true;
    },
    handleCloseAutoFocus: () => {
      if (!isSelected.current) return;
      isSelected.current = false;
      // The menu moves the focus right after this handler.
      queueMicrotask(open);
    },
  };
}
