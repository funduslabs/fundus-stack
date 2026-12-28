import type { IDialogState } from "./IDialogState.ts";

/** The dialog of the action chosen last in the menu of a row. */
export interface IRowDialog<TChoice> {
  /** The action chosen last; none yet without. */
  readonly choice: TChoice | undefined;
  /** Tells the choices apart: as the `key` of the dialog, each starts afresh and reads the row anew. */
  readonly id: number;
  /** Whether the dialog is open. */
  readonly state: IDialogState;
  /** Opens the dialog of an action. */
  readonly choose: (choice: TChoice) => void;
}
