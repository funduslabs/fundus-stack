import type { IUser } from "../../../interfaces/IUser.ts";

/**
 * A stored user change: the user as stored and whether its status changed.
 */
export interface IUserUpdate {
  /** The user as stored. */
  readonly user: IUser;
  /** Whether its status changed, so its membership is applied after the commit. */
  readonly hasStatusChanged: boolean;
}
