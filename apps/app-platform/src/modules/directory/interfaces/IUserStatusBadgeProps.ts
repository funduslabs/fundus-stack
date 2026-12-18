import type { IUser } from "@fundusstack/platform-sdk";

/** Props of `UserStatusBadge`. */
export interface IUserStatusBadgeProps {
  /** The user's status; none counts as active. */
  readonly status: IUser["status"];
}
