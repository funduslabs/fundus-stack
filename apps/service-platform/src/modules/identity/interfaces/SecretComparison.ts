/**
 * Two secrets to compare.
 */
export interface SecretComparison {
  /** What the client sent. */
  readonly presented: string;
  /** What is configured. */
  readonly expected: string;
}
