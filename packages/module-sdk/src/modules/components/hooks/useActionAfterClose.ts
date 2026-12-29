import { useRef } from "react";
import type { IActionAfterClose } from "../interfaces/IActionAfterClose.ts";
import type { IRowAction } from "../interfaces/IRowAction.ts";

/**
 * Runs the action chosen in a menu of a row after the menu closed, with the
 * focus on the button of the row's menu: a dialog the action opens can then
 * return the focus there instead of to an item that is gone (WCAG 2.4.3),
 * also when the action was chosen with the mouse.
 *
 * @param findOpener Finds the button of the row's menu.
 * @returns What remembers the action, and what runs it.
 */
export function useActionAfterClose(findOpener: () => HTMLElement | null): IActionAfterClose {
  const chosen = useRef<IRowAction | undefined>(undefined);
  return {
    choose: (action) => {
      chosen.current = action;
    },
    handleCloseAutoFocus: () => {
      const action = chosen.current;
      chosen.current = undefined;
      if (action === undefined) return;
      // The menu moves focus right after this handler.
      setTimeout(() => {
        findOpener()?.focus();
        action.onSelect();
      });
    },
  };
}
