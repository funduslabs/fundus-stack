import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";

/**
 * A session revoked through `/organization/users/{userId}/sessions/{id}`.
 */
export interface IRevokedSession {
  /** Whether it was the session of the request, whose cookie is cleared. */
  readonly isCurrent: boolean;
  /** The realm of the session, for the cookie name. */
  readonly realm: ISignInRealm;
}
