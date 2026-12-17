import type { ReactNode } from "react";

/** Props of a directory page that shows the access given to its principal. */
export interface IAccessSlotProps {
  /**
   * The roles and permissions given to the team or service account, from
   * the access screens; the page shows it below its own sections once the
   * principal is read. The route fills it, as domains do not import each other.
   */
  readonly accessSection: ReactNode;
}
