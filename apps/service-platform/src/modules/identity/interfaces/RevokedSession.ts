import type { SignInRealm } from "../../../interfaces/SignInRealm.ts";

/**
 * A session revoked through `/organization/users/{userId}/sessions/{id}`.
 */
export interface RevokedSession {
  /** Whether it was the session of the request, whose cookie is cleared. */
  readonly current: boolean;
  /** The realm of the session, for the cookie name. */
  readonly realm: SignInRealm;
}
