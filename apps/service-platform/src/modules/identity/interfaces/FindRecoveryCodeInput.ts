/**
 * Looks up an unused recovery code of a user or operator.
 */
export interface FindRecoveryCodeInput {
  /** The user or operator. */
  readonly subjectId: string;
  /** SHA-256 of the normalized code. */
  readonly codeHash: string;
}
