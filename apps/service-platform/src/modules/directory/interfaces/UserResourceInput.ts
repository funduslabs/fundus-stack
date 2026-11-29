import type { User } from "./User.ts";

/**
 * What `toUserResource` maps.
 */
export interface UserResourceInput {
  /** The stored user. */
  readonly user: User;
  /** Whether the user has an active authenticator app (from the identity module). */
  readonly mfaEnabled: boolean;
}
