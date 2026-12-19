/**
 * Two secrets to compare.
 */
export interface ISecretComparison {
  /** What the client sent. */
  readonly presented: string;
  /** What is configured. */
  readonly expected: string;
}
