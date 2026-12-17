import type { User } from "../../../interfaces/User.ts";

/**
 * The identity claims of a user a grant covers.
 */
export interface ClaimsInput {
  /** The user. */
  readonly user: User;
  /** The granted claims (`openid`, `profile`, `email`). */
  readonly claims: readonly string[];
}
