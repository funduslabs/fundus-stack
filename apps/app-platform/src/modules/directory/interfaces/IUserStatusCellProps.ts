import type { IUser } from "@fundusstack/platform-sdk";

/** Props of `UserStatusCell`. */
export interface IUserStatusCellProps {
  /** The user of the row. */
  readonly user: IUser;
}
