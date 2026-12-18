import type { User } from "../../../interfaces/User.ts";

/**
 * A stored user change: the user as stored and whether its status changed.
 */
export interface UserUpdate {
  /** The user as stored. */
  readonly user: User;
  /** Whether its status changed, so its membership is applied after the commit. */
  readonly statusChanged: boolean;
}
