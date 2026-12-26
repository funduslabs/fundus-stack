import { type ComponentProps, type ReactNode } from "react";

/** Props of {@link AppShellTopBar}. */
export interface IAppShellTopBarProps extends Omit<ComponentProps<"header">, "children"> {
  /** On the left, after the drawer's button on small screens: e.g. the product or a breadcrumb. */
  readonly start?: ReactNode;
  /** In the middle of the window, e.g. a `CommandMenuTrigger`. */
  readonly center?: ReactNode;
  /** On the right, e.g. the user menu. */
  readonly end?: ReactNode;
}
