import type { IUserVersion } from "./IUserVersion.ts";

/** A user's new status, sent against the version the admin saw. */
export interface IUserStatusChange extends IUserVersion {
  /** The new status. */
  readonly status: "active" | "deactivated";
}
