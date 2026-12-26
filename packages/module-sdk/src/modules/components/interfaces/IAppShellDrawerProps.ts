import type { IAppShellProps } from "./IAppShellProps.ts";

/** Props of the navigation drawer of an `AppShell` on narrow screens. */
export interface IAppShellDrawerProps extends Pick<IAppShellProps, "sidebar" | "navigationTitle"> {
  /** Whether the drawer is open. */
  readonly isOpen: boolean;
  /** The drawer opened or closed. */
  readonly onOpenChange: (isOpen: boolean) => void;
}
