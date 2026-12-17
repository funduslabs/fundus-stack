import type { Application } from "@fundusstack/platform-sdk";

/** Props of `ApplicationActionButton`. */
export interface IApplicationActionButtonProps {
  /** The application. */
  readonly application: Application;
  /** Asks before its block or unblock. */
  readonly onClick: (application: Application) => void;
}
