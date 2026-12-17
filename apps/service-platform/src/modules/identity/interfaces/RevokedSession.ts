import type { SignInRealm } from "../../../interfaces/SignInRealm.ts";

/**
 * A session revoked through `/organization/users/{id}/sessions/{sessionId}`.
 */
export interface RevokedSession {
  /** Whether it was the session of the request, whose cookie is cleared. */
  readonly current: boolean;
  /** The realm of the session, for the cookie name. */
  readonly realm: SignInRealm;
}
