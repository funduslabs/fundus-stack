import { type ComponentProps, type ReactNode } from "react";

export interface IAppShellTopBarProps extends Omit<ComponentProps<"header">, "children"> {
  /** On the left, after the drawer's button on small screens: e.g. the product or a breadcrumb. */
  start?: ReactNode;
  /** In the middle of the window, e.g. a `CommandMenuTrigger`. */
  center?: ReactNode;
  /** On the right, e.g. the user menu. */
  end?: ReactNode;
}
