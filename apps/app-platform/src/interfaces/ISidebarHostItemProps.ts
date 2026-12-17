import type { HostPageNavigation } from "../router/hostPages.tsx";

/** Props of `SidebarHostItem`. */
export interface ISidebarHostItemProps {
  /** The page of the platform. */
  readonly entry: HostPageNavigation;
  /** The path of the sidebar's current entry. */
  readonly currentPath: string | undefined;
}
