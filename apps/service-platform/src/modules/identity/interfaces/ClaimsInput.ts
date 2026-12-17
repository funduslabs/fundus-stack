import type { User } from "../../directory/index.ts";

/**
 * The identity claims of a user a grant covers.
 */
export interface ClaimsInput {
  /** The user. */
  readonly user: User;
  /** The granted claims (`openid`, `profile`, `email`). */
  readonly claims: readonly string[];
}
