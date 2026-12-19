/**
 * Names one OAuth access token and the time it must still be open at.
 */
export interface IIsAccessTokenOpenArgs {
  /** Id of the access token. */
  readonly tokenId: string;
  /** The time the token must not have expired by. */
  readonly at: Date;
}
