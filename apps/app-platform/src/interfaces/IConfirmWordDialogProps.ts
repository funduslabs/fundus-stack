import type { IConfirmation } from "./IConfirmation.ts";
import type { IDialogReturnFocus } from "./IDialogReturnFocus.ts";

/** Props of `ConfirmWordDialog`. */
export interface IConfirmWordDialogProps {
  /** The confirmation to ask, with its `word`. */
  readonly confirmation: IConfirmation;
  /** Gives focus back when the dialog closes. */
  readonly focus: IDialogReturnFocus;
  /** Opens or closes the dialog. */
  readonly onOpenChange: (isOpen: boolean) => void;
}
