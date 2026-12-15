import { type ComponentProps, type ReactNode } from "react";

export interface IAppShellProps extends ComponentProps<"div"> {
  /**
   * Usually a `Sidebar`. Static on wide screens, a drawer on small ones.
   * Without one, e.g. on a page with nothing to navigate, the content fills
   * the whole width and there is no drawer to open.
   */
  sidebar?: ReactNode;
  /** Usually an `AppShellTopBar`: one bar across the whole window, above sidebar and content. */
  topBar?: ReactNode;
  /** Title at the top of the mobile drawer, e.g. the current area; "Navigation" in the page's language by default. */
  navigationTitle?: ReactNode;
  /** Controls the mobile drawer; uncontrolled when omitted. */
  isMobileNavOpen?: boolean;
  onMobileNavOpenChange?: (isOpen: boolean) => void;
}
