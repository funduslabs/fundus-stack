import type { ReactNode } from "react";

/** Props of `WebhookShell`. */
export interface IWebhookShellProps {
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
