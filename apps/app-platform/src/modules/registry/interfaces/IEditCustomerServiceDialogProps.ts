import type { RefObject } from "react";
import type { ICustomerServiceProps } from "./ICustomerServiceProps.ts";

/** Props of `EditCustomerServiceDialog`. */
export interface IEditCustomerServiceDialogProps extends ICustomerServiceProps {
  /** Closes the dialog. */
  readonly onClose: () => void;
  /** The control focus goes back to; without it the one that had the focus before. */
  readonly returnFocusTo?: RefObject<HTMLElement | null>;
}
