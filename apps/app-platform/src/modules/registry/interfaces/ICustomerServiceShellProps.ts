import type { ReactNode } from "react";

/** Props of `CustomerServiceShell`. */
export interface ICustomerServiceShellProps {
  /** The heading: the name of the service, or a placeholder while it loads. */
  readonly title: ReactNode;
  /** Buttons next to the heading. */
  readonly actions?: ReactNode;
  /** The content of the page. */
  readonly children: ReactNode;
}
