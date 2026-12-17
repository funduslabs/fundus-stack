/**
 * What `verifyCode` compares.
 */
export interface VerifyCodeInput {
  /** The code as entered. */
  readonly code: string;
  /** The stored hash from `hashCode`; `null` when nothing can match. */
  readonly hash: string | null;
}
