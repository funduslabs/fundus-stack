import type { SessionChanges } from "./SessionChanges.ts";

/**
 * A change of one session.
 */
export interface UpdateSessionInput {
  /** Id of the session. */
  readonly sessionId: string;
  /** The columns to set. */
  readonly changes: SessionChanges;
}
