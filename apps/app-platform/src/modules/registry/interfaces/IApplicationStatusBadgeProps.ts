import type { IApplication } from "@fundusstack/platform-sdk";

/** Props of `ApplicationStatusBadge`. */
export interface IApplicationStatusBadgeProps {
  /** The status of the application. */
  readonly status: IApplication["status"];
}
