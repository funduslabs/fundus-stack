/**
 * Which processed messages to delete.
 */
export interface PurgeInput {
  /** Age after processing, in milliseconds. */
  readonly olderThanMs: number;
  /** How many at most in one statement. */
  readonly limit: number;
}
