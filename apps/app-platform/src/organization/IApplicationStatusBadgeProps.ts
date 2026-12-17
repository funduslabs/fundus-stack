import type { Application } from "@fundusstack/platform-sdk";

/** Props of `ApplicationStatusBadge`. */
export interface IApplicationStatusBadgeProps {
  /** The status of the application. */
  readonly status: Application["status"];
}
