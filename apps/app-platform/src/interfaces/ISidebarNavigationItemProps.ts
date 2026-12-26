/** Props of `SidebarNavigationItem`. */
export interface ISidebarNavigationItemProps {
  /** The page the entry opens. */
  readonly path: string;
  /** A name of the `@fundusstack/module-sdk/components` icon set. */
  readonly icon: string;
  /** The label of the entry. */
  readonly label: string;
  /** Whether the entry is the current page. */
  readonly isActive: boolean;
}
