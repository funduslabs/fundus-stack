/**
 * An access token of a service account to check.
 */
export interface IIsServiceAccountTokenOpenArgs {
  /** The token. */
  readonly tokenId: string;
  /** When to check it. */
  readonly at: Date;
}
