import { type RefObject, useRef } from "react";
import type { IMenuChoice } from "../interfaces/IMenuChoice.ts";

/**
 * What the user chose in a menu that opens dialogs. The dialog opens once
 * the menu is gone and its button has the focus, so the dialog gives focus
 * back to that button.
 *
 * @param onChoose Called with the choice after the menu closed.
 * @returns The button's ref, what remembers a choice and the menu's focus handler.
 */
export function useMenuChoice<TChoice>(onChoose: (choice: TChoice) => void): IMenuChoice<TChoice> {
  const trigger: RefObject<HTMLButtonElement | null> = useRef(null);
  const chosen = useRef<TChoice>(undefined);
  return {
    trigger,
    choose: (choice) => {
      chosen.current = choice;
    },
    handleCloseAutoFocus: (event) => {
      const choice = chosen.current;
      chosen.current = undefined;
      event.preventDefault();
      trigger.current?.focus();
      if (choice !== undefined) onChoose(choice);
    },
  };
}
