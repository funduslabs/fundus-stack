import type { Session } from "./Session.ts";

/**
 * A new session and the token for its cookie, which is not stored.
 */
export interface IssuedSession {
  /** The stored session. */
  readonly session: Session;
  /** The opaque token for the cookie. */
  readonly token: string;
}
