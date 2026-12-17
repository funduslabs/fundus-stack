import type { IHostNavigationEntry } from "./IHostNavigationEntry.ts";

/** Props of `SidebarHostItem`. */
export interface ISidebarHostItemProps {
  /** The page of the platform. */
  readonly entry: IHostNavigationEntry;
  /** The path of the sidebar's current entry. */
  readonly currentPath: string | undefined;
}
