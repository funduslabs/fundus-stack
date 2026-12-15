import { type ComponentProps, type ReactNode } from "react";

export interface ISidebarItemProps extends ComponentProps<"a"> {
  readonly icon?: ReactNode;
  /** Marks the current page (`aria-current="page"`). */
  readonly isActive?: boolean;
  /** Count or badge on the right, e.g. unread items. */
  readonly count?: ReactNode;
  /** Render your router's link component as the item. */
  readonly asChild?: boolean;
}
