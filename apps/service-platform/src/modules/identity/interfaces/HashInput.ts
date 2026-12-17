/**
 * Looks a secret up by its SHA-256 hash.
 */
export interface HashInput {
  /** The hash (`hashToken`). */
  readonly hash: string;
}
