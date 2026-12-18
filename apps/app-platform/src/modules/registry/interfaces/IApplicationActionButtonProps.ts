import type { IApplication } from "@fundusstack/platform-sdk";

/** Props of `ApplicationActionButton`. */
export interface IApplicationActionButtonProps {
  /** The application. */
  readonly application: IApplication;
  /** Asks before its block or unblock. */
  readonly onClick: (application: IApplication) => void;
}
