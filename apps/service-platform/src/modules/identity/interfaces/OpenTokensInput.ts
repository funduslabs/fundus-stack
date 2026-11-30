/**
 * The tokens of a user or service account that are not revoked yet.
 */
export interface OpenTokensInput {
  /** The user or service account. */
  readonly subjectId: string;
  /** Only tokens created up to this moment. */
  readonly createdUntil: Date;
}
