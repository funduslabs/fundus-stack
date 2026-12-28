import type { IHostNavigationChildren } from "./IHostNavigationChildren.ts";

/** Props of `SidebarSettingsItems`. */
export interface ISidebarSettingsItemsProps {
  /** Which sub-items to show. */
  readonly of: IHostNavigationChildren;
  /** The path of the sidebar's current entry. */
  readonly currentPath: string | undefined;
}
