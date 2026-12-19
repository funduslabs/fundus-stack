import type { ISessionChanges } from "./ISessionChanges.ts";

/**
 * A change of one session.
 */
export interface IUpdateSessionArgs {
  /** Id of the session. */
  readonly sessionId: string;
  /** The columns to set. */
  readonly changes: ISessionChanges;
}
