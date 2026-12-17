import type { ReactNode } from "react";

/** Props of `WebhookShell`. */
export interface IWebhookShellProps {
  /** The last entry of the breadcrumb: the endpoint, or the id before it is known. */
  readonly current: string | undefined;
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
