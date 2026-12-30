import type { RefObject } from "react";
import type { ICustomerModuleProps } from "./ICustomerModuleProps.ts";

/** Props of `EditCustomerModuleDialog`. */
export interface IEditCustomerModuleDialogProps extends ICustomerModuleProps {
  /** Closes the dialog. */
  readonly onClose: () => void;
  /** The control focus goes back to; without it the one that had the focus before. */
  readonly returnFocusTo?: RefObject<HTMLElement | null>;
}
