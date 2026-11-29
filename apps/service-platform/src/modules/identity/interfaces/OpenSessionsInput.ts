/**
 * Names the sessions of a user or operator that are not revoked yet.
 */
export interface OpenSessionsInput {
  /** The user (`usr_…`) or operator (`opr_…`). */
  readonly subjectId: string;
  /** Only sessions created up to this moment. */
  readonly createdUntil: Date;
}
