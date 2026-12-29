import type { ReactNode } from "react";

/** Props of `SidebarNavigationItem`. */
export interface ISidebarNavigationItemProps {
  /** The page the entry opens. */
  readonly path: string;
  /** A name of the `@fundusstack/module-sdk/components` icon set; a sub-item has none. */
  readonly icon?: string;
  /** The label of the entry. */
  readonly label: ReactNode;
  /** Whether the entry is the current page. */
  readonly isActive: boolean;
  /** How many objects the page lists, on the right of the entry. */
  readonly count?: string | undefined;
  /** The entry's sub-items, below it while `isOpen`. */
  readonly items?: ReactNode;
  /** Whether the sub-items show. */
  readonly isOpen?: boolean;
}
