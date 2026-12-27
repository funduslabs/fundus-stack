import type { ReactNode, Ref } from "react";

/** Props of the content panel of an `AppShell`. */
export interface IAppShellMainProps {
  /** Whether a sidebar is beside the panel. */
  readonly hasSidebar: boolean;
  /** Receives the place below the scrolling area. */
  readonly footerRef: Ref<HTMLDivElement>;
  /** The content. */
  readonly children?: ReactNode;
}
