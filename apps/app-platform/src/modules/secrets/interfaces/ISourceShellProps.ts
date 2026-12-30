import type { ReactNode } from "react";

/** Props of `SourceShell`. */
export interface ISourceShellProps {
  /** The heading. */
  readonly title: ReactNode;
  /** The actions next to the heading. */
  readonly actions?: ReactNode;
  /** Whether the source is being read. */
  readonly isBusy?: boolean;
  /** The content. */
  readonly children: ReactNode;
}
