import type { IConfirmation } from "./IConfirmation.ts";

/** Props of `ConfirmDialog`. */
export interface IConfirmDialogProps {
  /** The confirmation to ask; the dialog is open while it is set. */
  readonly confirmation: IConfirmation | undefined;
  /** Clears the confirmation. */
  readonly onClose: () => void;
}
