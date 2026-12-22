import type { RefObject } from "react";

/** What the user chose in a menu that opens dialogs. */
export interface IMenuChoice<TChoice> {
  /** The button that opens the menu. */
  readonly trigger: RefObject<HTMLButtonElement | null>;
  /** Remembers the choice until the menu is closed. */
  readonly choose: (choice: TChoice) => void;
  /** Gives focus back to the button and hands over the choice; for `onCloseAutoFocus` of the menu. */
  readonly handleCloseAutoFocus: (event: Event) => void;
}
