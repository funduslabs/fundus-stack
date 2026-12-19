import type { SQL } from "drizzle-orm";
/**
 * Names the sessions of a user or operator that are not revoked yet.
 */
export interface ILockOpenSessionsOfSubjectArgs {
  /** The user or operator. */
  readonly subjectId: string;
  /** Only sessions created up to this moment, on the database's clock (`eventCutoffOf`, `now()`). */
  readonly createdUntil: SQL;
}
