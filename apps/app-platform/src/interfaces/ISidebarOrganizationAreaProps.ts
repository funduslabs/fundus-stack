/** Props of `SidebarOrganizationArea`. */
export interface ISidebarOrganizationAreaProps {
  /** Where the way back leads. */
  readonly back: string;
  /** Whether the sidebar is the mobile drawer, which has a close button instead of the way back. */
  readonly isInDrawer: boolean;
  /** The path of the sidebar's current entry. */
  readonly currentPath: string | undefined;
  /** The paths of the entries whose sub-items show. */
  readonly expandedPaths: readonly string[];
}
