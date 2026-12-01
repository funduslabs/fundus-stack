/**
 * One token of a user or service account.
 */
export interface SubjectTokenInput {
  /** The user or service account. */
  readonly subjectId: string;
  /** Id of the token. */
  readonly tokenId: string;
}
