import type { RefObject } from "react";

/** Props of `RegisterCustomerServiceDialog`. */
export interface IRegisterCustomerServiceDialogProps {
  /** Whether the dialog is open. */
  readonly open: boolean;
  /** Called to open or close it. */
  readonly onOpenChange: (open: boolean) => void;
  /** The control focus goes back to when the dialog is dismissed. */
  readonly returnFocusTo: RefObject<HTMLElement | null>;
}
