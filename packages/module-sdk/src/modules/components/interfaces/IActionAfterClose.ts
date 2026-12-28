import type { IRowAction } from "./IRowAction.ts";

/** Runs the action chosen in a menu once the menu is closed. */
export interface IActionAfterClose {
  /** Remembers the chosen action. */
  readonly choose: (action: IRowAction) => void;
  /** Runs it; goes to `onCloseAutoFocus` of the menu's content. */
  readonly handleCloseAutoFocus: () => void;
}
