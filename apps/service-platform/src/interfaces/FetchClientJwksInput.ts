/**
 * A key document to fetch.
 */
export interface FetchClientJwksInput {
  /** The `jwks_uri`. */
  readonly url: string;
  /** Private addresses that may be reached. */
  readonly allowedPrivateAddresses: readonly string[];
}
