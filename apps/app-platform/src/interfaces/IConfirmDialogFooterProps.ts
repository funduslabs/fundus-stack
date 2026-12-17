import type { IConfirmation } from "./IConfirmation.ts";

/** Props of `ConfirmDialogFooter`. */
export interface IConfirmDialogFooterProps {
  /** The confirmation. */
  readonly confirmation: IConfirmation;
  /** Whether the change is running. */
  readonly isRunning: boolean;
  /** Runs the change. */
  readonly onConfirm: () => void;
}
