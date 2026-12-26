import type { ReactNode } from "react";

/** Props of the list of a `SidebarGroup`. */
export interface ISidebarGroupListProps {
  /** The id of the group's label, if it has one. */
  readonly labelledBy: string | undefined;
  /** The items. */
  readonly children: ReactNode;
}
