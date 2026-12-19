import type { IUser } from "../../../interfaces/IUser.ts";

/**
 * The identity claims of a user a grant covers.
 */
export interface IUserinfoClaimsOfArgs {
  /** The user. */
  readonly user: IUser;
  /** The granted claims (`openid`, `profile`, `email`). */
  readonly claims: readonly string[];
}
