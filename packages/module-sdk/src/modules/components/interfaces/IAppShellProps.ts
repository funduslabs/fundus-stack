import { type ComponentProps, type ReactNode } from "react";

/** Props of {@link AppShell}. */
export interface IAppShellProps extends ComponentProps<"div"> {
  /**
   * Usually a `Sidebar`. Static on wide screens, a drawer on small ones.
   * Without one, e.g. on a page with nothing to navigate, the content fills
   * the whole width and there is no drawer to open.
   */
  readonly sidebar?: ReactNode;
  /** Usually an `AppShellBanner`: a state of the app above the top bar, on every page. */
  readonly banner?: ReactNode;
  /** Usually an `AppShellTopBar`: one bar across the whole window, above sidebar and content. */
  readonly topBar?: ReactNode;
  /** Title at the top of the mobile drawer, e.g. the current area; "Navigation" in the page's language by default. */
  readonly navigationTitle?: ReactNode;
  /** Controls the mobile drawer; uncontrolled when omitted. */
  readonly isMobileNavOpen?: boolean;
  /** Called when the mobile drawer opens or closes. */
  readonly onMobileNavOpenChange?: (isOpen: boolean) => void;
}
