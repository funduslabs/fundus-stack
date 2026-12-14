/**
 * Names the sessions of a user or operator that are not revoked yet.
 */
export interface OpenSessionsInput {
  /** The user or operator. */
  readonly subjectId: string;
  /** Only sessions created up to this moment. */
  readonly createdUntil: Date;
}
