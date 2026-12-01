/**
 * Names one OAuth access token and the time it must still be open at.
 */
export interface OpenAccessTokenInput {
  /** Id of the access token, `oat_…`. */
  readonly tokenId: string;
  /** The time the token must not have expired by. */
  readonly at: Date;
}
