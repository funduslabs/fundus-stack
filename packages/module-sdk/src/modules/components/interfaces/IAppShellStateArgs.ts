import type { ReactNode } from "react";

/** What the state of an `AppShell` depends on: its props of the same names. */
export interface IAppShellStateArgs {
  /** The sidebar, if there is one. */
  readonly sidebar: ReactNode;
  /** The bar across the window, if there is one. */
  readonly topBar: ReactNode;
  /** Whether the drawer is open, if the caller controls it. */
  readonly isMobileNavOpen: boolean | undefined;
  /** Called when the drawer opens or closes. */
  readonly onMobileNavOpenChange: ((isOpen: boolean) => void) | undefined;
}
