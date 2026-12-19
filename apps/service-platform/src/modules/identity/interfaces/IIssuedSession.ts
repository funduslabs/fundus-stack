import type { ISession } from "./ISession.ts";

/**
 * A new session and the token for its cookie, which is not stored.
 */
export interface IIssuedSession {
  /** The stored session. */
  readonly session: ISession;
  /** The opaque token for the cookie. */
  readonly token: string;
}
