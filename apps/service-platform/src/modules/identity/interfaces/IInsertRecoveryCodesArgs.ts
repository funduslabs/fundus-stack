/**
 * The recovery codes of an authenticator app, as hashes.
 */
export interface IInsertRecoveryCodesArgs {
  /** The authenticator app. */
  readonly factorId: string;
  /** Its user or operator. */
  readonly subjectId: string;
  /** SHA-256 of each normalized code. */
  readonly codeHashes: readonly string[];
}
