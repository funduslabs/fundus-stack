import type { ReactNode } from "react";
import type { ISidebarItemPartProps } from "./ISidebarItemPartProps.ts";

/** Props of the box around a `SidebarItem` and its sub-items. */
export interface ISidebarItemWrapperProps extends ISidebarItemPartProps {
  /** The sub-items, if the entry has any. */
  readonly items: ReactNode;
  /** Whether the sub-items show. */
  readonly isOpen: boolean;
}
