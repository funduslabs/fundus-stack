import type { IGiveAccessForm } from "./IGiveAccessForm.ts";

/** Props of `GiveAccessFooter`. */
export interface IGiveAccessFooterProps {
  /** The state of the form. */
  readonly form: IGiveAccessForm;
  /** Closes the dialog. */
  readonly onCancel: () => void;
}
