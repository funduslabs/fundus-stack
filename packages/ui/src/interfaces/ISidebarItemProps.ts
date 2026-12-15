import { type ComponentProps, type ReactNode } from "react";

export interface ISidebarItemProps extends ComponentProps<"a"> {
  icon?: ReactNode;
  /** Marks the current page (`aria-current="page"`). */
  isActive?: boolean;
  /** Count or badge on the right, e.g. unread items. */
  count?: ReactNode;
  /** Render your router's link component as the item. */
  asChild?: boolean;
}
