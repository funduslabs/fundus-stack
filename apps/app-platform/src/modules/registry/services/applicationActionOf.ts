import type { IApplication } from "@fundusstack/platform-sdk";
import type { IApplicationAction } from "../interfaces/IApplicationAction.ts";

/**
 * What the button of an application does in its status.
 *
 * @param status The status of the application.
 * @returns `unblock` for a blocked application, else `block`.
 */
export function applicationActionOf(status: IApplication["status"]): IApplicationAction {
  return status === "blocked" ? "unblock" : "block";
}
