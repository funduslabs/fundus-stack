import type { ReactNode } from "react";

/** Props of the content panel of an `AppShell`. */
export interface IAppShellMainProps {
  /** Whether a sidebar is beside the panel. */
  readonly hasSidebar: boolean;
  /** The content. */
  readonly children?: ReactNode;
}
