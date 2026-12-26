import { type ComponentProps, type ReactNode } from "react";

/** Props of {@link SidebarItem}. */
export interface ISidebarItemProps extends ComponentProps<"a"> {
  /** Icon before the label. */
  readonly icon?: ReactNode;
  /** Marks the current page (`aria-current="page"`). */
  readonly isActive?: boolean;
  /** Count or badge on the right, e.g. unread items. */
  readonly count?: ReactNode;
  /** Render your router's link component as the item. */
  readonly asChild?: boolean;
}
