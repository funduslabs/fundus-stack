import type { ReactNode } from "react";

/** Props of a directory page that shows the access given to its principal. */
export interface IAccessSlotProps<TPrincipal> {
  /**
   * The roles and permissions given to the team or service account, from
   * the access screens, for the principal the page has read; the page shows
   * it below its own sections. The route passes it, as domains do not import
   * each other, and the principal is handed over so it is not read twice.
   */
  readonly getAccessSection: (principal: TPrincipal) => ReactNode;
}
