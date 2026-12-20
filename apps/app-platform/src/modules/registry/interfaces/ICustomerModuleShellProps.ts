import type { ReactNode } from "react";

/** Props of `CustomerModuleShell`. */
export interface ICustomerModuleShellProps {
  /** The heading. */
  readonly title: ReactNode;
  /** The actions next to the heading. */
  readonly actions?: ReactNode;
  /** The content. */
  readonly children: ReactNode;
}
