import type { ReactNode } from "react";

/** Props of `IdentityProviderShell`. */
export interface IIdentityProviderShellProps {
  /** The last entry of the breadcrumb: the name, or the id before it is known. */
  readonly current: string;
  /** The heading of the page. */
  readonly title: ReactNode;
  /** The description below the heading. */
  readonly description?: string | undefined;
  /** The actions next to the heading. */
  readonly actions?: ReactNode;
  /** Whether the page is still loading. */
  readonly isBusy?: boolean;
  /** The content of the page. */
  readonly children: ReactNode;
}
