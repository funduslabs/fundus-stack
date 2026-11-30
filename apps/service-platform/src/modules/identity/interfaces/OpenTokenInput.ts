/**
 * Names one personal access token or API token and the time it must still
 * be open at.
 */
export interface OpenTokenInput {
  /** Id of the token (`pat_…` or `apt_…`). */
  readonly tokenId: string;
  /** The time the token must not have expired by. */
  readonly at: Date;
}
