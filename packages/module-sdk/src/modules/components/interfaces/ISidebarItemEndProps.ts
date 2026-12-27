import type { ReactNode } from "react";

/** Props of the end of a `SidebarItem`. */
export interface ISidebarItemEndProps {
  /** The count, if any. */
  readonly count: ReactNode;
  /** Whether the entry has sub-items. */
  readonly isExpandable: boolean;
  /** Whether the sub-items show. */
  readonly isOpen: boolean;
}
