import type { ReactNode } from "react";

/** Props of `SidebarSubItems`. */
export interface ISidebarSubItemsProps {
  /** Whether the sub-items show. */
  readonly isOpen: boolean;
  /** `SidebarItem`s without an icon. */
  readonly children: ReactNode;
}
